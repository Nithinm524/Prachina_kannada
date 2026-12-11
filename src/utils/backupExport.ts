import type { SavedDocument } from '../types/inscription';
import {
  downloadHistoryBackupJsonApi,
  downloadHistoryBackupZipApi,
} from '../services/apiClient';

function triggerBlobDownload(blob: Blob, filename: string): void {
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

function todayStamp(): string {
  return new Date().toISOString().slice(0, 10);
}

function safeSlug(raw: string, fallback = 'record'): string {
  const cleaned = (raw || '')
    .trim()
    .replace(/[^A-Za-z0-9._-]/g, '_')
    .replace(/^[._]+|[._]+$/g, '');
  return cleaned.slice(0, 64) || fallback;
}

// CRC-32 lookup table for fallback browser ZIP archive packaging
const CRC32_TABLE = (() => {
  const table = new Uint32Array(256);
  for (let i = 0; i < 256; i += 1) {
    let c = i;
    for (let k = 0; k < 8; k += 1) {
      c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    }
    table[i] = c >>> 0;
  }
  return table;
})();

function crc32(bytes: Uint8Array): number {
  let c = 0xffffffff;
  for (let i = 0; i < bytes.length; i += 1) {
    c = CRC32_TABLE[(c ^ bytes[i]) & 0xff] ^ (c >>> 8);
  }
  return (c ^ 0xffffffff) >>> 0;
}

function buildUncompressedZip(entries: Array<{ name: string; data: Uint8Array }>): Uint8Array {
  const encoder = new TextEncoder();
  const localParts: Uint8Array[] = [];
  const centralParts: Uint8Array[] = [];
  let offset = 0;

  for (const entry of entries) {
    const nameBytes = encoder.encode(entry.name);
    const crc = crc32(entry.data);
    const size = entry.data.length;

    const localHeader = new Uint8Array(30 + nameBytes.length);
    const lv = new DataView(localHeader.buffer);
    lv.setUint32(0, 0x04034b50, true);
    lv.setUint16(4, 20, true);
    lv.setUint16(6, 0x0800, true); // UTF-8 filename flag
    lv.setUint16(8, 0, true); // store (method 0)
    lv.setUint16(10, 0, true);
    lv.setUint16(12, 0, true);
    lv.setUint32(14, crc, true);
    lv.setUint32(18, size, true);
    lv.setUint32(22, size, true);
    lv.setUint16(26, nameBytes.length, true);
    lv.setUint16(28, 0, true);
    localHeader.set(nameBytes, 30);

    localParts.push(localHeader, entry.data);

    const centralHeader = new Uint8Array(46 + nameBytes.length);
    const cv = new DataView(centralHeader.buffer);
    cv.setUint32(0, 0x02014b50, true);
    cv.setUint16(4, 20, true);
    cv.setUint16(6, 20, true);
    cv.setUint16(8, 0x0800, true);
    cv.setUint16(10, 0, true);
    cv.setUint16(12, 0, true);
    cv.setUint16(14, 0, true);
    cv.setUint32(16, crc, true);
    cv.setUint32(20, size, true);
    cv.setUint32(24, size, true);
    cv.setUint16(28, nameBytes.length, true);
    cv.setUint16(30, 0, true);
    cv.setUint16(32, 0, true);
    cv.setUint16(34, 0, true);
    cv.setUint16(36, 0, true);
    cv.setUint32(38, 0, true);
    cv.setUint32(42, offset, true);
    centralHeader.set(nameBytes, 46);

    centralParts.push(centralHeader);
    offset += localHeader.length + entry.data.length;
  }

  let centralSize = 0;
  for (const part of centralParts) centralSize += part.length;

  const endRecord = new Uint8Array(22);
  const ev = new DataView(endRecord.buffer);
  ev.setUint32(0, 0x06054b50, true);
  ev.setUint16(4, 0, true);
  ev.setUint16(6, 0, true);
  ev.setUint16(8, entries.length, true);
  ev.setUint16(10, entries.length, true);
  ev.setUint32(12, centralSize, true);
  ev.setUint32(16, offset, true);
  ev.setUint16(20, 0, true);

  const totalLen = offset + centralSize + endRecord.length;
  const out = new Uint8Array(totalLen);
  let pos = 0;
  for (const part of localParts) {
    out.set(part, pos);
    pos += part.length;
  }
  for (const part of centralParts) {
    out.set(part, pos);
    pos += part.length;
  }
  out.set(endRecord, pos);
  return out;
}

function buildFallbackPayload(records: SavedDocument[], favouriteIds: string[]) {
  return {
    platform: 'Prachina Kannada (ಪ್ರಾಚೀನ ಕನ್ನಡ)',
    backup_version: '2.0',
    exported_at_utc: new Date().toISOString(),
    record_count: records.length,
    favourite_inscription_ids: favouriteIds,
    records: records.map((rec) => ({
      ...rec,
      originalOcrText:
        rec.originalOcrText ?? rec.recognition.originalOcrText ?? rec.recognition.recognizedText,
      correctedTranscription: rec.editedText,
      scholarlyReference: rec.scholarlyReference ?? rec.recognition.scholarlyReference ?? null,
    })),
  };
}

export async function exportHistoryAsJson(
  records: SavedDocument[],
  favouriteIds: string[]
): Promise<void> {
  const filename = `prachina-kannada-history-backup-${todayStamp()}.json`;
  const normalizedRecords = records.map((rec) => ({
    ...rec,
    originalOcrText:
      rec.originalOcrText ?? rec.recognition.originalOcrText ?? rec.recognition.recognizedText,
    correctedTranscription: rec.editedText,
    scholarlyReference: rec.scholarlyReference ?? rec.recognition.scholarlyReference ?? null,
  }));

  try {
    await downloadHistoryBackupJsonApi(normalizedRecords, favouriteIds, filename);
  } catch {
    const fallback = buildFallbackPayload(records, favouriteIds);
    const blob = new Blob([JSON.stringify(fallback, null, 2)], {
      type: 'application/json;charset=utf-8',
    });
    triggerBlobDownload(blob, filename);
  }
}

export async function exportHistoryAsZip(
  records: SavedDocument[],
  favouriteIds: string[]
): Promise<void> {
  const filename = `prachina-kannada-history-backup-${todayStamp()}.zip`;
  const normalizedRecords = records.map((rec) => ({
    ...rec,
    originalOcrText:
      rec.originalOcrText ?? rec.recognition.originalOcrText ?? rec.recognition.recognizedText,
    correctedTranscription: rec.editedText,
    scholarlyReference: rec.scholarlyReference ?? rec.recognition.scholarlyReference ?? null,
  }));

  try {
    await downloadHistoryBackupZipApi(normalizedRecords, favouriteIds, filename);
  } catch {
    const encoder = new TextEncoder();
    const entries: Array<{ name: string; data: Uint8Array }> = [];
    const payload = buildFallbackPayload(records, favouriteIds);

    entries.push({
      name: 'manifest.json',
      data: encoder.encode(
        JSON.stringify(
          {
            platform: payload.platform,
            backup_version: payload.backup_version,
            exported_at_utc: payload.exported_at_utc,
            record_count: payload.record_count,
            favourite_inscription_ids: payload.favourite_inscription_ids,
          },
          null,
          2
        )
      ),
    });

    const jsonRecords = payload.records.map((rec, idx) => {
      const folder = `records/${String(idx + 1).padStart(2, '0')}-${safeSlug(
        rec.fileName,
        `record-${idx + 1}`
      )}`;
      const origOcr = rec.originalOcrText || '';
      const corrected = rec.correctedTranscription || '';
      const ref = rec.scholarlyReference;

      if (origOcr.trim()) {
        entries.push({ name: `${folder}/01-original-ocr.txt`, data: encoder.encode(origOcr) });
      }
      if (corrected.trim()) {
        entries.push({
          name: `${folder}/02-corrected-transcription.txt`,
          data: encoder.encode(corrected),
        });
      }
      if (ref?.referenceText?.trim()) {
        entries.push({
          name: `${folder}/03-scholarly-reference.txt`,
          data: encoder.encode(`# ${ref.title}\n# Source: ${ref.sourceAttribution}\n\n${ref.referenceText}`),
        });
      }

      if (rec.imagePreviewDataUrl?.startsWith('data:image/')) {
        const m = rec.imagePreviewDataUrl.match(/^data:image\/(jpeg|jpg|png|webp);base64,(.+)$/);
        if (m) {
          const ext = m[1] === 'jpeg' || m[1] === 'jpg' ? '.jpg' : `.${m[1]}`;
          const binStr = atob(m[2]);
          const bytes = new Uint8Array(binStr.length);
          for (let i = 0; i < binStr.length; i += 1) bytes[i] = binStr.charCodeAt(i);
          entries.push({ name: `${folder}/image${ext}`, data: bytes });
        }
      }

      const cleanRec = {
        ...rec,
        imagePreviewDataUrl: rec.imagePreviewDataUrl?.startsWith('data:image/')
          ? `${folder}/image`
          : rec.imagePreviewDataUrl,
      };
      entries.push({
        name: `${folder}/metadata.json`,
        data: encoder.encode(JSON.stringify(cleanRec, null, 2)),
      });
      return cleanRec;
    });

    entries.push({
      name: 'records.json',
      data: encoder.encode(JSON.stringify(jsonRecords, null, 2)),
    });

    const zipBytes = buildUncompressedZip(entries);
    const zipBuffer = zipBytes.buffer.slice(
      zipBytes.byteOffset,
      zipBytes.byteOffset + zipBytes.byteLength
    ) as ArrayBuffer;
    triggerBlobDownload(new Blob([zipBuffer], { type: 'application/zip' }), filename);
  }
}
