export type FeatureType =
  | 'generate'
  | 'restore'
  | 'remove_bg'
  | 'poster'
  | 'passport'
  | 'retouch'
  | 'style'
  | 'age';

export interface AppState {
  idea: string;
  aiPrompt: string;
  images: string[]; // Base64
  selectedFeature: FeatureType;
  targetAge: number | '';
  aspectRatio: '1:1' | '16:9' | '9:16' | '4:3' | '3:4';
  generateCount: number;
  isGeneratingIdea: boolean;
  isGeneratingImage: boolean;
  generatedImages: string[];
}
