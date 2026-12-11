import { useCallback, useEffect, useState } from 'react';

export type SpeechRateMode = 'scholar' | 'normal';

interface SpeechSnapshot {
  activeId: string | null;
  isSpeaking: boolean;
  hasKannadaVoice: boolean;
  isSupported: boolean;
  rateMode: SpeechRateMode;
  errorMessage: string | null;
}

type Listener = (snapshot: SpeechSnapshot) => void;

const RATE_VALUES: Record<SpeechRateMode, number> = {
  scholar: 0.76,
  normal: 0.96,
};

let currentUtterance: SpeechSynthesisUtterance | null = null;
let listeners = new Set<Listener>();

let state: SpeechSnapshot = {
  activeId: null,
  isSpeaking: false,
  hasKannadaVoice: false,
  isSupported: typeof window !== 'undefined' && 'speechSynthesis' in window,
  rateMode: 'scholar',
  errorMessage: null,
};

function emit() {
  listeners.forEach((listener) => listener({ ...state }));
}

function findKannadaVoice(): SpeechSynthesisVoice | null {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) return null;
  const voices = window.speechSynthesis.getVoices();
  if (!voices.length) return null;

  const exactKnIn = voices.find((v) => v.lang.toLowerCase() === 'kn-in');
  if (exactKnIn) return exactKnIn;

  const anyKn = voices.find((v) => v.lang.toLowerCase().startsWith('kn'));
  if (anyKn) return anyKn;

  const namedKannada = voices.find((v) => v.name.toLowerCase().includes('kannada'));
  if (namedKannada) return namedKannada;

  return null;
}

function refreshVoiceAvailability() {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
  const voice = findKannadaVoice();
  const nextHasKannada = Boolean(voice);
  if (nextHasKannada !== state.hasKannadaVoice) {
    state = { ...state, hasKannadaVoice: nextHasKannada };
    emit();
  }
}

let voicesBound = false;
function ensureVoicesBound() {
  if (voicesBound || typeof window === 'undefined' || !('speechSynthesis' in window)) return;
  voicesBound = true;
  refreshVoiceAvailability();
  if (typeof window.speechSynthesis.addEventListener === 'function') {
    window.speechSynthesis.addEventListener('voiceschanged', refreshVoiceAvailability);
  } else {
    window.speechSynthesis.onvoiceschanged = refreshVoiceAvailability;
  }
}

/**
 * Normalizes archaic Halegannada glyphs and epigraphic markers so modern
 * Web Speech API synthesizers pronounce ancient lines cleanly without skipping
 * obsolete Unicode characters or reading brackets aloud.
 */
export function normalizeKannadaForSpeech(rawText: string): string {
  return rawText
    .replace(/ಱ/g, 'ರ')
    .replace(/ೞ/g, 'ಳ')
    .replace(/ೱ/g, '')
    .replace(/ೲ/g, '')
    .replace(/\[(?:ಅಸ್ಪಷ್ಟ|unclear|illegible|damaged|\.{2,}|…)\]/gi, ' ')
    .replace(/\|\|/g, '. ')
    .replace(/\|/g, ', ')
    .replace(/[“”"']/g, '')
    .replace(/\.\.\.|…/g, ', ')
    .replace(/\n+/g, '. ')
    .replace(/\s{2,}/g, ' ')
    .trim();
}

export function stopKannadaSpeech() {
  if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
    window.speechSynthesis.cancel();
  }
  currentUtterance = null;
  if (state.activeId !== null || state.isSpeaking) {
    state = { ...state, activeId: null, isSpeaking: false };
    emit();
  }
}

export function setKannadaSpeechRate(mode: SpeechRateMode) {
  if (state.rateMode !== mode) {
    state = { ...state, rateMode: mode };
    emit();
  }
}

export function speakKannadaSnippet(id: string, rawText: string, overrideRate?: number) {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
    state = {
      ...state,
      isSupported: false,
      errorMessage: 'Web Speech API audio synthesis is not supported in this browser.',
    };
    emit();
    return;
  }

  ensureVoicesBound();

  // Toggle off if clicking the currently speaking snippet
  if (state.isSpeaking && state.activeId === id) {
    stopKannadaSpeech();
    return;
  }

  const normalized = normalizeKannadaForSpeech(rawText);
  if (!normalized) return;

  window.speechSynthesis.cancel();
  currentUtterance = null;

  const utterance = new SpeechSynthesisUtterance(normalized);
  const kannadaVoice = findKannadaVoice();
  if (kannadaVoice) {
    utterance.voice = kannadaVoice;
    utterance.lang = kannadaVoice.lang;
  } else {
    utterance.lang = 'kn-IN';
  }

  utterance.rate = overrideRate ?? RATE_VALUES[state.rateMode];
  utterance.pitch = 1.0;

  utterance.onstart = () => {
    if (currentUtterance === utterance) {
      state = {
        ...state,
        activeId: id,
        isSpeaking: true,
        errorMessage: null,
      };
      emit();
    }
  };

  utterance.onend = () => {
    if (currentUtterance === utterance) {
      currentUtterance = null;
      state = { ...state, activeId: null, isSpeaking: false };
      emit();
    }
  };

  utterance.onerror = (event) => {
    if (currentUtterance === utterance) {
      currentUtterance = null;
      const errCode = (event as SpeechSynthesisErrorEvent).error;
      const isCancelled = errCode === 'canceled' || errCode === 'interrupted';
      state = {
        ...state,
        activeId: null,
        isSpeaking: false,
        errorMessage: isCancelled
          ? null
          : 'Unable to play Kannada pronunciation on this device voice configuration.',
      };
      emit();
    }
  };

  currentUtterance = utterance;
  state = {
    ...state,
    activeId: id,
    isSpeaking: true,
    errorMessage: null,
  };
  emit();

  window.speechSynthesis.speak(utterance);
}

export function useKannadaSpeech(stopOnUnmount = false) {
  const [snapshot, setSnapshot] = useState<SpeechSnapshot>(() => {
    ensureVoicesBound();
    return { ...state };
  });

  useEffect(() => {
    ensureVoicesBound();
    const listener: Listener = (next) => setSnapshot(next);
    listeners.add(listener);
    setSnapshot({ ...state });
    return () => {
      listeners.delete(listener);
      if (stopOnUnmount) {
        stopKannadaSpeech();
      }
    };
  }, [stopOnUnmount]);

  const speak = useCallback((id: string, text: string, overrideRate?: number) => {
    speakKannadaSnippet(id, text, overrideRate);
  }, []);

  const stop = useCallback(() => {
    stopKannadaSpeech();
  }, []);

  const setRateMode = useCallback((mode: SpeechRateMode) => {
    setKannadaSpeechRate(mode);
  }, []);

  return {
    ...snapshot,
    speak,
    stop,
    setRateMode,
  };
}
