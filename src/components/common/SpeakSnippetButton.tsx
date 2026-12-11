import { Square, Volume2 } from 'lucide-react';
import type { Language } from '../../types/inscription';
import { useKannadaSpeech } from '../../hooks/useKannadaSpeech';

interface SpeakSnippetButtonProps {
  snippetId: string;
  text: string;
  language: Language;
  variant?: 'button' | 'icon';
  labelEn?: string;
  labelKn?: string;
  tone?: 'terracotta' | 'olive' | 'dark';
  className?: string;
}

export function SpeakSnippetButton({
  snippetId,
  text,
  language,
  variant = 'button',
  labelEn = 'Listen',
  labelKn = 'ಕೇಳಿ',
  tone = 'terracotta',
  className = '',
}: SpeakSnippetButtonProps) {
  const { activeId, isSpeaking, isSupported, speak } = useKannadaSpeech();
  const isThisPlaying = isSpeaking && activeId === snippetId;
  const hasText = Boolean(text && text.trim());

  if (!isSupported || !hasText) return null;

  const activeStyle =
    tone === 'olive'
      ? 'bg-[#496B50] border-[#496B50] text-[#F8F3E8] shadow-xs'
      : tone === 'dark'
      ? 'bg-[#C49A45] border-[#C49A45] text-[#292821] shadow-xs'
      : 'bg-[#713B36] border-[#713B36] text-[#F8F3E8] shadow-xs';

  const idleStyle =
    tone === 'olive'
      ? 'bg-[#F8F3E8] border-[#496B50]/45 text-[#496B50] hover:bg-[#496B50] hover:text-[#F8F3E8]'
      : tone === 'dark'
      ? 'bg-[#292821]/80 border-[#C49A45]/50 text-[#E8D7B8] hover:bg-[#C49A45] hover:text-[#292821]'
      : 'bg-[#F8F3E8] border-[#C49A45]/55 text-[#713B36] hover:bg-[#713B36] hover:text-[#F8F3E8]';

  const title = isThisPlaying
    ? language === 'kn'
      ? 'ಧ್ವನಿ ನಿಲ್ಲಿಸಿ'
      : 'Stop pronunciation'
    : language === 'kn'
    ? 'ಕನ್ನಡ ಉಚ್ಚಾರಣೆ ಕೇಳಿ'
    : 'Listen to Kannada pronunciation';

  if (variant === 'icon') {
    return (
      <button
        type="button"
        onClick={(e) => {
          e.stopPropagation();
          speak(snippetId, text);
        }}
        title={title}
        aria-label={title}
        aria-pressed={isThisPlaying}
        className={`inline-flex items-center justify-center w-7 h-7 rounded-md border transition-colors shrink-0 ${
          isThisPlaying ? activeStyle : idleStyle
        } ${className}`}
      >
        {isThisPlaying ? (
          <Square className="w-3 h-3 fill-current" />
        ) : (
          <Volume2 className="w-3.5 h-3.5" />
        )}
      </button>
    );
  }

  return (
    <button
      type="button"
      onClick={(e) => {
        e.stopPropagation();
        speak(snippetId, text);
      }}
      title={title}
      aria-pressed={isThisPlaying}
      className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg border text-[11px] font-bold transition-colors whitespace-nowrap shrink-0 ${
        isThisPlaying ? activeStyle : idleStyle
      } ${className}`}
    >
      {isThisPlaying ? (
        <>
          <Square className="w-3 h-3 fill-current" />
          <span>{language === 'kn' ? 'ನಿಲ್ಲಿಸಿ' : 'Stop'}</span>
        </>
      ) : (
        <>
          <Volume2 className="w-3.5 h-3.5" />
          <span>{language === 'kn' ? labelKn : labelEn}</span>
        </>
      )}
    </button>
  );
}

interface SpeechCadenceToggleProps {
  language: Language;
  className?: string;
}

export function SpeechCadenceToggle({ language, className = '' }: SpeechCadenceToggleProps) {
  const { isSupported, rateMode, setRateMode } = useKannadaSpeech();
  if (!isSupported) return null;

  return (
    <div
      className={`inline-flex items-center gap-1 p-0.5 rounded-lg border border-[#C49A45]/45 bg-[#EFE3CD] text-[11px] font-bold shrink-0 ${className}`}
      role="group"
      aria-label={language === 'kn' ? 'ಉಚ್ಚಾರಣಾ ವೇಗ' : 'Pronunciation speed'}
    >
      <button
        type="button"
        onClick={() => setRateMode('scholar')}
        className={`px-2 py-1 rounded-md transition-colors whitespace-nowrap tabular-nums ${
          rateMode === 'scholar'
            ? 'bg-[#713B36] text-[#F8F3E8]'
            : 'text-[#594638] hover:text-[#292821]'
        }`}
      >
        {language === 'kn' ? 'ನಿಧಾನ · 0.76x' : 'Slow · 0.76x'}
      </button>
      <button
        type="button"
        onClick={() => setRateMode('normal')}
        className={`px-2 py-1 rounded-md transition-colors whitespace-nowrap tabular-nums ${
          rateMode === 'normal'
            ? 'bg-[#713B36] text-[#F8F3E8]'
            : 'text-[#594638] hover:text-[#292821]'
        }`}
      >
        {language === 'kn' ? 'ಸಹಜ · 0.96x' : 'Normal · 0.96x'}
      </button>
    </div>
  );
}
