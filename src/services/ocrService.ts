import type { RecognitionResult } from '../types/inscription';
import {
  preprocessUploadedImage,
  triggerRecognitionJob,
  uploadInscriptionFile,
} from './apiClient';

export interface OcrRequestPayload {
  imageBase64: string;
  mimeType: string;
  fileName?: string;
  periodHint?: string;
  ocrProvider?: 'gemini_experimental' | 'custom';
  rotationDegrees?: number;
  existingImageId?: string;
  file?: File;
}

export interface IOcrService {
  recognize(payload: OcrRequestPayload): Promise<RecognitionResult>;
}

function base64ToFile(base64: string, mimeType: string, fileName: string): File {
  const byteString = atob(base64);
  const bytes = new Uint8Array(byteString.length);
  for (let i = 0; i < byteString.length; i += 1) {
    bytes[i] = byteString.charCodeAt(i);
  }
  const blob = new Blob([bytes], { type: mimeType || 'image/jpeg' });
  return new File([blob], fileName || 'inscription.jpg', {
    type: mimeType || 'image/jpeg',
  });
}

export class BackendOcrService implements IOcrService {
  async recognize(payload: OcrRequestPayload): Promise<RecognitionResult> {
    let imageId = payload.existingImageId;

    if (!imageId) {
      const uploadFile =
        payload.file ||
        base64ToFile(
          payload.imageBase64,
          payload.mimeType,
          payload.fileName || 'inscription.jpg'
        );
      const uploaded = await uploadInscriptionFile(uploadFile);
      imageId = uploaded.image_id;
    }

    if (payload.rotationDegrees && Math.abs(payload.rotationDegrees) > 0.01) {
      await preprocessUploadedImage(imageId, {
        rotation_degrees: payload.rotationDegrees,
        apply_denoise: true,
        apply_clahe: true,
        apply_threshold: true,
        apply_sharpen: true,
      });
    }

    return triggerRecognitionJob(imageId, {
      periodHint: payload.periodHint,
      ocrProvider: payload.ocrProvider,
      runPreprocessing: true,
      asyncMode: false,
    });
  }
}

export const ocrService: IOcrService = new BackendOcrService();

export async function recognizeInscription(
  payload: OcrRequestPayload
): Promise<RecognitionResult> {
  return ocrService.recognize(payload);
}
