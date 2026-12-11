import type { RecognitionResult, TranslationResult } from '../types/inscription';

export function downloadTextFile(filename: string, content: string): void {
  const blob = new Blob([content], { type: 'text/plain;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

export function buildCombinedReport(
  fileName: string,
  extractedText: string,
  recognition: RecognitionResult,
  translation: TranslationResult | null
): string {
  const lines: string[] = [
    '============================================================',
    'PRACHINA KANNADA (ಪ್ರಾಚೀನ ಕನ್ನಡ) — INSCRIPTION REPORT',
    '============================================================',
    `Source File: ${fileName}`,
    `Generated: ${new Date().toLocaleString()}`,
    `Estimated Script / Period: ${recognition.scriptPeriodEstimate}`,
    `Legibility Assessment: ${recognition.confidenceNote}`,
    '',
    '------------------------------------------------------------',
    'A. RECOGNIZED ANCIENT KANNADA TEXT (ಮೂಲ ಶಾಸನ ಪಠ್ಯ)',
    '------------------------------------------------------------',
    extractedText || '[No text extracted]',
    '',
  ];

  if (recognition.damagedPortions.length > 0) {
    lines.push('Damaged / Unreadable Portions:');
    recognition.damagedPortions.forEach((d) => lines.push(`- ${d}`));
    lines.push('');
  }

  if (recognition.uncertainSegments.length > 0) {
    lines.push('Uncertain Characters / Segments:');
    recognition.uncertainSegments.forEach((seg) =>
      lines.push(`- "${seg.text}"${seg.line ? ` (Line ${seg.line})` : ''}: ${seg.reason}`)
    );
    lines.push('');
  }

  if (translation) {
    lines.push(
      '------------------------------------------------------------',
      'B. MODERN KANNADA TRANSLATION (ಆಧುನಿಕ ಕನ್ನಡ ಅನುವಾದ)',
      '------------------------------------------------------------',
      translation.modernKannada,
      '',
      '------------------------------------------------------------',
      'C. EXPLANATION IN MODERN KANNADA (ವಿವರಣೆ)',
      '------------------------------------------------------------',
      translation.explanationKannada,
      '',
      'English Summary:',
      translation.englishSummary,
      ''
    );

    if (translation.wordByWord.length > 0) {
      lines.push(
        '------------------------------------------------------------',
        'WORD-BY-WORD GLOSSARY (ಪದಶಃ ಅರ್ಥ)',
        '------------------------------------------------------------'
      );
      translation.wordByWord.forEach((w) => {
        lines.push(
          `${w.ancient}  ->  ${w.modernKannada}  |  ${w.meaningKannada} (${w.meaningEnglish})${
            w.uncertain ? ' [Uncertain]' : ''
          }`
        );
      });
      lines.push('');
    }
  }

  return lines.join('\n');
}
