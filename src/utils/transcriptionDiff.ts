import type {
  CharDiffSegment,
  LineComparison,
  TranscriptionComparison,
  WordDiffSegment,
} from '../types/inscription';

function normalizeText(raw: string): string {
  return raw
    .normalize('NFC')
    .replace(/\r\n?/g, '\n')
    .split('\n')
    .map((line) => line.replace(/[ \t]+/g, ' ').trim())
    .join('\n')
    .replace(/\n{3,}/g, '\n\n')
    .trim();
}

function tokenizeWords(text: string): string[] {
  const norm = normalizeText(text);
  if (!norm) return [];
  return norm.match(/\[[^\]]+\]|\S+/g) || [];
}

interface RawOp<T> {
  op: 'equal' | 'replace' | 'insert' | 'delete';
  a: T[];
  b: T[];
}

function lcsDiff<T>(a: T[], b: T[]): RawOp<T>[] {
  const m = a.length;
  const n = b.length;

  // Guard against overly huge inputs in browser memory
  if (m * n > 250000) {
    if (a.join('') === b.join('')) {
      return [{ op: 'equal', a, b }];
    }
    return [{ op: 'replace', a, b }];
  }

  const dp: Uint32Array[] = Array.from({ length: m + 1 }, () => new Uint32Array(n + 1));
  for (let i = m - 1; i >= 0; i -= 1) {
    for (let j = n - 1; j >= 0; j -= 1) {
      if (a[i] === b[j]) {
        dp[i][j] = dp[i + 1][j + 1] + 1;
      } else {
        dp[i][j] = dp[i + 1][j] >= dp[i][j + 1] ? dp[i + 1][j] : dp[i][j + 1];
      }
    }
  }

  const rawSteps: Array<{ op: 'equal' | 'delete' | 'insert'; itemA?: T; itemB?: T }> = [];
  let i = 0;
  let j = 0;
  while (i < m && j < n) {
    if (a[i] === b[j]) {
      rawSteps.push({ op: 'equal', itemA: a[i], itemB: b[j] });
      i += 1;
      j += 1;
    } else if (dp[i + 1][j] >= dp[i][j + 1]) {
      rawSteps.push({ op: 'delete', itemA: a[i] });
      i += 1;
    } else {
      rawSteps.push({ op: 'insert', itemB: b[j] });
      j += 1;
    }
  }
  while (i < m) {
    rawSteps.push({ op: 'delete', itemA: a[i] });
    i += 1;
  }
  while (j < n) {
    rawSteps.push({ op: 'insert', itemB: b[j] });
    j += 1;
  }

  // Coalesce adjacent delete+insert into 'replace' and merge adjacent equals
  const ops: RawOp<T>[] = [];
  let idx = 0;
  while (idx < rawSteps.length) {
    const step = rawSteps[idx];
    if (step.op === 'equal') {
      const equalA: T[] = [];
      const equalB: T[] = [];
      while (idx < rawSteps.length && rawSteps[idx].op === 'equal') {
        equalA.push(rawSteps[idx].itemA as T);
        equalB.push(rawSteps[idx].itemB as T);
        idx += 1;
      }
      ops.push({ op: 'equal', a: equalA, b: equalB });
    } else {
      const delA: T[] = [];
      const insB: T[] = [];
      while (idx < rawSteps.length && rawSteps[idx].op !== 'equal') {
        if (rawSteps[idx].op === 'delete') delA.push(rawSteps[idx].itemA as T);
        else insB.push(rawSteps[idx].itemB as T);
        idx += 1;
      }
      if (delA.length > 0 && insB.length > 0) {
        ops.push({ op: 'replace', a: delA, b: insB });
      } else if (delA.length > 0) {
        ops.push({ op: 'delete', a: delA, b: [] });
      } else if (insB.length > 0) {
        ops.push({ op: 'insert', a: [], b: insB });
      }
    }
  }
  return ops;
}

export function computeWordDiffClient(ocrText: string, refText: string): WordDiffSegment[] {
  const ops = lcsDiff(tokenizeWords(ocrText), tokenizeWords(refText));
  return ops.map((op) => ({
    op: op.op,
    ocrTokens: op.a,
    referenceTokens: op.b,
  }));
}

export function computeCharDiffClient(ocrText: string, refText: string): CharDiffSegment[] {
  const ops = lcsDiff(Array.from(normalizeText(ocrText)), Array.from(normalizeText(refText)));
  return ops.map((op) => ({
    op: op.op,
    ocrText: op.a.join(''),
    referenceText: op.b.join(''),
  }));
}

export function compareTranscriptionsClient(
  ocrText: string,
  referenceText: string,
  comparedTarget: 'original_ocr' | 'corrected'
): TranscriptionComparison {
  const wordSegs = computeWordDiffClient(ocrText, referenceText);
  const charSegs = computeCharDiffClient(ocrText, referenceText);

  let matchingTokens = 0;
  let substitutedSpans = 0;
  let missingFromOcr = 0;
  let extraInOcr = 0;
  for (const seg of wordSegs) {
    if (seg.op === 'equal') matchingTokens += seg.ocrTokens.length;
    else if (seg.op === 'replace')
      substitutedSpans += Math.max(seg.ocrTokens.length, seg.referenceTokens.length);
    else if (seg.op === 'insert') missingFromOcr += seg.referenceTokens.length;
    else if (seg.op === 'delete') extraInOcr += seg.ocrTokens.length;
  }

  let matchingChars = 0;
  let substitutedChars = 0;
  let missingCharsInOcr = 0;
  let extraCharsInOcr = 0;
  for (const seg of charSegs) {
    if (seg.op === 'equal') matchingChars += Array.from(seg.ocrText).length;
    else if (seg.op === 'replace')
      substitutedChars += Math.max(
        Array.from(seg.ocrText).length,
        Array.from(seg.referenceText).length
      );
    else if (seg.op === 'insert') missingCharsInOcr += Array.from(seg.referenceText).length;
    else if (seg.op === 'delete') extraCharsInOcr += Array.from(seg.ocrText).length;
  }

  const ocrLines = normalizeText(ocrText).split('\n').filter(Boolean);
  const refLines = normalizeText(referenceText).split('\n').filter(Boolean);
  const maxLines = Math.max(ocrLines.length, refLines.length);
  const lineComparisons: LineComparison[] = [];
  for (let idx = 0; idx < maxLines; idx += 1) {
    const oLine = ocrLines[idx] || '';
    const rLine = refLines[idx] || '';
    lineComparisons.push({
      lineNumber: idx + 1,
      ocrLine: oLine,
      referenceLine: rLine,
      identical: Boolean(oLine) && oLine === rLine,
      wordDiff: computeWordDiffClient(oLine, rLine),
      charDiff: computeCharDiffClient(oLine, rLine),
    });
  }

  return {
    comparedTarget,
    wordDiff: {
      segments: wordSegs,
      counts: {
        ocrTokenCount: tokenizeWords(ocrText).length,
        referenceTokenCount: tokenizeWords(referenceText).length,
        matchingTokens,
        substitutedSpans,
        missingFromOcr,
        extraInOcr,
      },
    },
    charDiff: {
      segments: charSegs,
      counts: {
        ocrCharCount: Array.from(normalizeText(ocrText)).length,
        referenceCharCount: Array.from(normalizeText(referenceText)).length,
        matchingChars,
        substitutedChars,
        missingCharsInOcr,
        extraCharsInOcr,
      },
    },
    lineComparisons,
    disclaimer:
      'Character-level and word-level differences are shown for manual scholarly review only. Original OCR and corrected transcriptions are never silently overwritten, and no numeric accuracy score is claimed without a verified evaluation dataset.',
  };
}
