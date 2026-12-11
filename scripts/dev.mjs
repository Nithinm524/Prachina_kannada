import fs from 'node:fs';
import net from 'node:net';
import path from 'node:path';
import { spawn, spawnSync } from 'node:child_process';

const rootDir = process.cwd();
const backendDir = path.join(rootDir, 'backend');
const venvDir = path.join(backendDir, '.venv');
const venvPythonLinux = path.join(venvDir, 'bin', 'python');
const venvPythonWin = path.join(venvDir, 'Scripts', 'python.exe');
const venvUvicornLinux = path.join(venvDir, 'bin', 'uvicorn');
const venvUvicornWin = path.join(venvDir, 'Scripts', 'uvicorn.exe');

const proxyTarget = process.env.VITE_BACKEND_PROXY_TARGET || 'http://127.0.0.1:8001';
let backendHost = '127.0.0.1';
let backendPort = 8001;
try {
  const parsed = new URL(proxyTarget);
  backendHost = parsed.hostname || '127.0.0.1';
  backendPort = Number(parsed.port || 8001);
} catch {
  // use defaults
}

function getVenvUvicorn() {
  if (fs.existsSync(venvUvicornLinux)) return venvUvicornLinux;
  if (fs.existsSync(venvUvicornWin)) return venvUvicornWin;
  return null;
}

function getSystemPython() {
  for (const candidate of process.platform === 'win32' ? ['python', 'py'] : ['python3', 'python']) {
    const res = spawnSync(candidate, ['--version'], { stdio: 'ignore' });
    if (res.status === 0) return candidate;
  }
  return null;
}

function hasSystemUvicorn(pythonBin) {
  if (!pythonBin) return false;
  const res = spawnSync(pythonBin, ['-m', 'uvicorn', '--version'], { stdio: 'ignore' });
  return res.status === 0;
}

function isPortOpen(host, port) {
  return new Promise((resolve) => {
    const socket = net.createConnection({ host, port });
    socket.setTimeout(500);
    socket.on('connect', () => {
      socket.destroy();
      resolve(true);
    });
    socket.on('error', () => resolve(false));
    socket.on('timeout', () => {
      socket.destroy();
      resolve(false);
    });
  });
}

async function waitForPort(host, port, timeoutMs = 15000) {
  const deadline = Date.now() + timeoutMs;
  while (Date.now() < deadline) {
    if (await isPortOpen(host, port)) return true;
    await new Promise((r) => setTimeout(r, 150));
  }
  return false;
}

function runAsync(cmd, args, cwd = rootDir) {
  return new Promise((resolve, reject) => {
    const child = spawn(cmd, args, { cwd, stdio: 'inherit' });
    child.on('error', reject);
    child.on('exit', (code) => {
      if (code === 0) resolve();
      else reject(new Error(`${cmd} ${args.join(' ')} exited with code ${code}`));
    });
  });
}

async function bootstrapBackendEnv() {
  const pythonBin = getSystemPython();
  if (!pythonBin) {
    console.error('Python 3 not found; cannot bootstrap FastAPI backend.');
    return false;
  }

  const requirementsPath = path.join(backendDir, 'requirements.txt');
  try {
    const ensurepipCheck = spawnSync(pythonBin, ['-c', 'import ensurepip'], { stdio: 'ignore' });
    if (ensurepipCheck.status === 0) {
      console.log('Bootstrapping FastAPI backend virtualenv...');
      await runAsync(pythonBin, ['-m', 'venv', venvDir]);
    } else {
      console.log('Bootstrapping pip & FastAPI backend virtualenv...');
      const getPipPath = '/tmp/get-pip.py';
      await runAsync('curl', ['-fsSL', 'https://bootstrap.pypa.io/get-pip.py', '-o', getPipPath]);
      await runAsync(pythonBin, [getPipPath, '--break-system-packages', '--root-user-action=ignore', '-q']);
      await runAsync(pythonBin, ['-m', 'pip', 'install', '--break-system-packages', '--root-user-action=ignore', '-q', 'virtualenv']);
      await runAsync(pythonBin, ['-m', 'virtualenv', '-q', venvDir]);
    }

    const venvPy = fs.existsSync(venvPythonLinux) ? venvPythonLinux : venvPythonWin;
    await runAsync(venvPy, ['-m', 'pip', 'install', '--root-user-action=ignore', '-q', '-r', requirementsPath]);
    return Boolean(getVenvUvicorn());
  } catch (err) {
    console.error('Failed to bootstrap FastAPI backend environment:', err instanceof Error ? err.message : String(err));
    return false;
  }
}

let backendProc = null;
let shuttingDown = false;

function spawnUvicorn() {
  if (shuttingDown) return false;
  const venvUvicorn = getVenvUvicorn();
  const uvicornArgs = ['app.main:app', '--app-dir', backendDir, '--host', backendHost, '--port', String(backendPort)];

  if (venvUvicorn) {
    backendProc = spawn(venvUvicorn, uvicornArgs, { stdio: 'inherit' });
  } else {
    const sysPy = getSystemPython();
    if (hasSystemUvicorn(sysPy)) {
      backendProc = spawn(sysPy, ['-m', 'uvicorn', ...uvicornArgs], { stdio: 'inherit' });
    } else {
      return false;
    }
  }

  backendProc.on('error', (err) => {
    console.error('Failed to start FastAPI backend:', err.message);
  });
  return true;
}

async function ensureBackend() {
  if (await isPortOpen(backendHost, backendPort)) return;

  if (spawnUvicorn()) {
    await waitForPort(backendHost, backendPort, 15000);
    return;
  }

  // Missing virtualenv on fresh container: bootstrap asynchronously so Vite port 3000 opens promptly.
  bootstrapBackendEnv().then(async (ready) => {
    if (ready && !shuttingDown && !(await isPortOpen(backendHost, backendPort))) {
      spawnUvicorn();
    }
  });
}

await ensureBackend();

const extraArgs = process.argv.slice(2);
const hasPort = extraArgs.some((a) => a === '--port' || a.startsWith('--port='));
const hasHost = extraArgs.some((a) => a === '--host' || a.startsWith('--host='));
const viteArgs = [
  ...(hasPort ? [] : ['--port=3000']),
  ...(hasHost ? [] : ['--host=0.0.0.0']),
  ...extraArgs,
];

const viteBin = path.join(rootDir, 'node_modules', '.bin', 'vite');
const viteProc = spawn(viteBin, viteArgs, { stdio: 'inherit', shell: process.platform === 'win32' });

function shutdown(signal) {
  shuttingDown = true;
  if (backendProc && !backendProc.killed) {
    backendProc.kill(signal);
  }
  if (!viteProc.killed) {
    viteProc.kill(signal);
  }
}

process.on('SIGINT', () => shutdown('SIGINT'));
process.on('SIGTERM', () => shutdown('SIGTERM'));

viteProc.on('exit', (code) => {
  shuttingDown = true;
  if (backendProc && !backendProc.killed) {
    backendProc.kill('SIGTERM');
  }
  process.exit(code ?? 0);
});
