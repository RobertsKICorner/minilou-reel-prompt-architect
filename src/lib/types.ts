export type TokenMode = 'low' | 'medium' | 'high';

export type ReelType =
  | 'auto'
  | 'emotional-story'
  | 'problem-solution'
  | 'material-texture'
  | 'open-play-transformation'
  | 'gift-occasion';

export const REEL_TYPE_LABELS: Record<ReelType, string> = {
  auto: 'Automatisch',
  'emotional-story': 'Emotional Story Reel',
  'problem-solution': 'Problem-Solution Reel',
  'material-texture': 'Material / Texture Reel',
  'open-play-transformation': 'Open Play / Transformation Reel',
  'gift-occasion': 'Gift / Occasion Reel',
};

export type InputType = 'image-to-video' | 'text-to-video' | 'hybrid';

export type RecommendedModel =
  | 'Higgsfield'
  | 'Seedance Image-to-Video'
  | 'Seedance Text-to-Video'
  | 'Kling';

export interface ProductInput {
  productName: string;
  brandName: string;
  productCategory: string;
  productDescription: string;
  briefing: string;
  mission: string;
  materialFacts: string;
  trustFacts: string;
  targetAudience: string;
  cta: string;
  language: string;
  tokenMode: TokenMode;
  reelType: ReelType;
  productImages: File[];
  additionalImages: File[];
}

export interface InternalBriefing {
  target_audience: string;
  hero_story: string;
  problem: string;
  solution: string;
  mission: string;
  usp_oneliner: string;
  material_facts: string[];
  trust_facts: string[];
  emotion: string;
  visual_mood: string;
  hooks: string[];
  cta: string;
  claim_risk_level: 'low' | 'medium' | 'high';
}

export interface Scene {
  scene_number: number;
  scene_title: string;
  purpose: string;
  duration_seconds: number;
  recommended_model: RecommendedModel;
  input_type: InputType;
  use_product_image: boolean;
  prompt: string;
  caption_overlay: string;
}

export interface CaptionOverlay {
  scene_number: number;
  time_range: string;
  caption: string;
}

export interface VideoReference {
  filename: string;
  description: string;
  style_extract: string;
}

export interface PromptPackage {
  brand_name: string;
  product_name: string;
  product_category: string;
  internal_briefing: InternalBriefing;
  recommended_reel_type: string;
  scene_count: number;
  global_style_prompt: string;
  scenes: Scene[];
  caption_overlay_table: CaptionOverlay[];
  hook_variants: string[];
  token_saver_notes: string[];
  video_references?: VideoReference[];
}
