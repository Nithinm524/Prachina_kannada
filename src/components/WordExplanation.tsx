import type { Language, WordMeaning } from '../types/inscription';
import { getCopy } from '../data/translations';
import { SpeakSnippetButton } from './common/SpeakSnippetButton';

interface WordExplanationProps {
  words: WordMeaning[];
  language: Language;
  activeWord: WordMeaning | null;
  onHoverWord: (word: WordMeaning | null) => void;
}

export function WordExplanation({
  words,
  language,
  activeWord,
  onHoverWord,
}: WordExplanationProps) {
  const copy = getCopy(language);

  if (!words || words.length === 0) return null;

  return (
    <div className="pt-6 border-t border-[#C49A45]/30 space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h4 className="font-display text-lg font-bold text-[#292821]">
          {copy.results.wordByWordTitle}
        </h4>
        <span className="text-xs font-semibold text-[#496B50]">
          Hover or select a term to highlight it in both texts
        </span>
      </div>

      {/* Interactive Word Chips */}
      <div className="flex flex-wrap gap-2">
        {words.map((item, idx) => {
          const isSelected = activeWord?.ancient === item.ancient;
          return (
            <button
              key={`${item.ancient}-${idx}`}
              type="button"
              onMouseEnter={() => onHoverWord(item)}
              onMouseLeave={() => onHoverWord(null)}
              onClick={() => onHoverWord(isSelected ? null : item)}
              className={`px-3.5 py-2 rounded-lg border text-left transition-all ${
                isSelected
                  ? 'border-[#713B36] bg-[#713B36] text-[#F8F3E8] shadow-sm'
                  : 'border-[#C49A45]/45 bg-[#F8F3E8] hover:border-[#A95636] hover:bg-[#EFE3CD]'
              }`}
            >
              <span
                className={`font-kannada text-sm font-semibold ${
                  isSelected ? 'text-[#E8D7B8]' : 'text-[#713B36]'
                }`}
              >
                {item.ancient}
              </span>
              <span
                className={`mx-1.5 text-xs ${
                  isSelected ? 'text-[#C49A45]' : 'text-[#A95636]'
                }`}
              >
                →
              </span>
              <span
                className={`font-kannada text-sm ${
                  isSelected ? 'text-[#F8F3E8]' : 'text-[#292821]'
                }`}
              >
                {item.modernKannada}
              </span>
            </button>
          );
        })}
      </div>

      {/* Detailed Glossary Table */}
      <div className="overflow-x-auto rounded-xl border border-[#C49A45]/40">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="bg-[#E8D7B8] border-b border-[#C49A45]/35 text-xs font-bold text-[#713B36]">
              <th className="py-3 px-4">{copy.learning.ancientCol}</th>
              <th className="py-3 px-4">{copy.learning.modernCol}</th>
              <th className="py-3 px-4">{copy.learning.meaningCol}</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#C49A45]/25 text-sm">
            {words.map((item, idx) => {
              const isSelected = activeWord?.ancient === item.ancient;
              return (
                <tr
                  key={`${item.ancient}-row-${idx}`}
                  onMouseEnter={() => onHoverWord(item)}
                  onMouseLeave={() => onHoverWord(null)}
                  className={`transition-colors cursor-pointer ${
                    isSelected
                      ? 'bg-[#C49A45]/20'
                      : 'bg-[#F8F3E8] hover:bg-[#EFE3CD]/70'
                  }`}
                >
                  <td className="py-3 px-4 font-kannada font-semibold text-[#713B36] align-top whitespace-nowrap">
                    <div className="flex items-center gap-2">
                      <span>{item.ancient}</span>
                      <SpeakSnippetButton
                        snippetId={`word-anc-${idx}-${item.ancient}`}
                        text={item.ancient}
                        language={language}
                        variant="icon"
                        tone="terracotta"
                      />
                    </div>
                    {item.uncertain && (
                      <span className="block text-[11px] font-sans font-normal text-[#A95636]">
                        {language === 'kn' ? '(ಅನಿಶ್ಚಿತ)' : '(uncertain)'}
                      </span>
                    )}
                  </td>
                  <td className="py-3 px-4 font-kannada font-medium text-[#496B50] align-top whitespace-nowrap">
                    <div className="flex items-center gap-2">
                      <span>{item.modernKannada}</span>
                      <SpeakSnippetButton
                        snippetId={`word-mod-${idx}-${item.modernKannada}`}
                        text={item.modernKannada}
                        language={language}
                        variant="icon"
                        tone="olive"
                      />
                    </div>
                  </td>
                  <td className="py-3 px-4 text-[#594638] align-top leading-relaxed">
                    <p className="font-kannada text-sm text-[#292821]">{item.meaningKannada}</p>
                    {item.meaningEnglish && (
                      <p className="text-xs text-[#594638]/85 mt-0.5">
                        {item.meaningEnglish}
                      </p>
                    )}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
