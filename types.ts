

export type TermType = 
  | 'slang' 
  | 'old_english' 
  | 'idiom' 
  | 'proverb' 
  | 'phrasal_verb' 
  | 'cultural_ref' 
  | 'euphemism' 
  | 'jargon' 
  | 'other';

export interface SpecialTerm {
  term: string;
  type: TermType;
  explanation: string;
  translatedTerm: string; // The corresponding phrase in the translated text (usually Free Translation)
}

export interface OcrResult {
  modelName: string; // Display name of the model
  originalText: string;
  literalTranslation: string; // Word-for-word translation
  freeTranslation: string;    // Natural, idiomatic translation
  specialTerms: SpecialTerm[];
}

export enum AppStatus {
  IDLE = 'IDLE',
  PROCESSING = 'PROCESSING',
  SUCCESS = 'SUCCESS',
  ERROR = 'ERROR',
}

export interface FileData {
  file: File;
  previewUrl: string;
  base64: string;
  mimeType: string;
}

// Extended to support external models
export type ModelKey = 
  | 'gemini-2.5-flash' 
  | 'gemini-3-pro-preview' 
  | 'gemini-flash-lite-latest'
  | 'external-gpt-4o'
  | 'external-claude-3-5-sonnet';

export interface ModelOption {
  id: ModelKey;
  label: string; // e.g. "Gemini 2.5 Flash (Balanced)"
  provider: 'google' | 'external';
}

export interface ExternalApiKeys {
  openai?: string;
  anthropic?: string;
}

// Global declaration for the AI Studio helper injected by the environment
declare global {
  interface AIStudio {
    hasSelectedApiKey: () => Promise<boolean>;
    openSelectKey: () => Promise<void>;
  }
}
