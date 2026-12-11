import type { TranslationResult } from '../types/inscription';
import { translateTextApi } from './apiClient';

export interface TranslationRequestPayload {
  ancientText: string;
  recognitionJobId?: string;
  contextNotes?: string;
  targetLanguage?: 'kn' | 'en' | 'both';
  translationMode?: 'literal' | 'simple' | 'balanced';
}

export interface ITranslationService {
  translate(payload: TranslationRequestPayload): Promise<TranslationResult>;
}

export class BackendTranslationService implements ITranslationService {
  async translate(payload: TranslationRequestPayload): Promise<TranslationResult> {
    return translateTextApi({
      ancientText: payload.ancientText,
      recognitionJobId: payload.recognitionJobId,
      contextNotes: payload.contextNotes,
      targetLanguage: payload.targetLanguage || 'both',
      translationMode: payload.translationMode || 'balanced',
    });
  }
}

export const translationService: ITranslationService = new BackendTranslationService();

export async function translateToModernKannada(
  payload: TranslationRequestPayload
): Promise<TranslationResult> {
  return translationService.translate(payload);
}
