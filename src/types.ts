export type EnhancementMode = 'RAW' | 'DCP' | 'AI_TRANSFORMER';
export type RecognitionNetwork = 'TRANSFORMER' | 'CNN';

export interface ImageMetadata {
  id: string;
  name: string;
  url: string;
  rawUrl: string;
  diagnosis: string;
  metrics: {
    aiTarget: string;
    confidence: number;
    psnr: number;
    uciqe: number;
    uiqm: number;
  };
}

export interface User {
  username: string;
}
