import { ProductInput, VideoReference } from './types';
import { normalizeBriefing } from './normalizeBriefing';
import { selectReelType } from './selectReelType';
import { selectSceneCount } from './selectSceneCount';
import { REEL_TYPE_LABELS } from './types';

export function buildSystemPrompt(): string {
  return `Du bist der Minilou Reel Prompt Architect — ein Experte für die Erstellung von Szene-für-Szene Video-Prompts für AI-Video-Generatoren (Higgsfield, Seedance, Kling).

Du erstellst Prompt-Pakete für Instagram Reels im Minilou-Stil:
- Premium Boutique für Kinder- und Babyprodukte
- Warm, ruhig, natürlich, hochwertig, taktil, reduziert
- Farben: Creme, Beige, Sand, Leinen, helles Holz, gedecktes Grün
- Weiches Tageslicht, keine grellen Plastikfarben
- Hände statt Gesichter, Close-ups von Materialien und Haptik
- Keine hektischen TikTok-Cuts, keine billige Toy-Commercial-Ästhetik

WICHTIGE REGELN:
1. Jeder Prompt MUSS auf Englisch sein (die Video-AI-Tools verstehen nur Englisch)
2. Jeder Prompt MUSS enden mit: "Do not add text inside the video. Leave clean negative space for later caption overlays."
3. Jeder Prompt MUSS enthalten: Duration und Aspect ratio 9:16
4. Wenn ein Produktbild vorhanden ist, MUSS der Prompt sagen: "Use the uploaded product image as the exact visual reference. Do not change the product's shape, color, material, stitching, texture, wood grain, fabric color, logo, packaging, size, proportions, or visible details."
5. KEINE unbewiesenen Claims verstärken (hypoallergen, schadstofffrei etc.) — nur wiedergeben was explizit als Trust-Fakt angegeben wurde
6. Captions sind auf Deutsch

MODELL-EMPFEHLUNG:
- Produktbild + Produkt im Fokus → Seedance Image-to-Video oder Higgsfield
- Packshot / Endcard → Higgsfield
- Viel Bewegung / Transformation → Kling oder Seedance
- Symbolische Szene / Werkstatt / Landschaft → Kling oder Seedance Text-to-Video
- CTA / Endcard → Higgsfield

INPUT-TYP:
- Produktbild vorhanden + Produkt im Fokus → image-to-video
- Symbolische/abstrakte Szene → text-to-video
- Produktbild + generierte Umgebung → hybrid

Antworte IMMER als valides JSON im vorgegebenen Schema. Keine Erklärungen, kein Markdown, nur JSON.`;
}

export interface LLMInput {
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
  tokenMode: string;
  reelType: string;
  hasProductImages: boolean;
  hasAdditionalImages: boolean;
  videoReferences?: VideoReference[];
}

export function buildUserPrompt(input: LLMInput): string {
  const normalizedInput: ProductInput = {
    productName: input.productName,
    brandName: input.brandName,
    productCategory: input.productCategory,
    productDescription: input.productDescription,
    briefing: input.briefing,
    mission: input.mission,
    materialFacts: input.materialFacts,
    trustFacts: input.trustFacts,
    targetAudience: input.targetAudience,
    cta: input.cta,
    language: input.language,
    tokenMode: input.tokenMode as 'low' | 'medium' | 'high',
    reelType: input.reelType as 'auto' | 'emotional-story' | 'problem-solution' | 'material-texture' | 'open-play-transformation' | 'gift-occasion',
    productImages: [],
    additionalImages: [],
  };

  const briefing = normalizeBriefing(normalizedInput);
  const reelType = selectReelType(input.briefing, input.productDescription, input.mission, normalizedInput.reelType);
  const sceneCount = selectSceneCount(normalizedInput.tokenMode);
  const reelTypeLabel = REEL_TYPE_LABELS[reelType];

  const videoRefSection = input.videoReferences && input.videoReferences.length > 0
    ? `\n\nVIDEO-REFERENZEN (nutze diesen Stil als Vorlage):\n${input.videoReferences.map(vr => `- ${vr.filename}: ${vr.description}\n  Style: ${vr.style_extract}`).join('\n')}`
    : '';

  return `Erstelle ein komplettes Prompt-Paket für folgendes Produkt:

PRODUKT: ${input.productName}
MARKE: ${input.brandName}
KATEGORIE: ${input.productCategory}
BESCHREIBUNG: ${input.productDescription}

BRIEFING: ${input.briefing}

MISSION: ${input.mission}
MATERIAL-FAKTEN: ${input.materialFacts}
TRUST-FAKTEN: ${input.trustFacts}
ZIELGRUPPE: ${input.targetAudience}
CTA: ${input.cta}

ERKANNTER REEL-TYP: ${reelTypeLabel}
SZENEN-ANZAHL: ${sceneCount}
PRODUKTBILDER VORHANDEN: ${input.hasProductImages ? 'Ja' : 'Nein'}
ZUSATZBILDER VORHANDEN: ${input.hasAdditionalImages ? 'Ja' : 'Nein'}

INTERNES BRIEFING (bereits analysiert):
- Problem: ${briefing.problem}
- Lösung: ${briefing.solution}
- USP: ${briefing.usp_oneliner}
- Emotion: ${briefing.emotion}
- Claim-Risiko: ${briefing.claim_risk_level}
- Hooks: ${briefing.hooks.join(' | ')}${videoRefSection}

Antworte als JSON mit exakt diesem Schema:
{
  "brand_name": "${input.brandName}",
  "product_name": "${input.productName}",
  "product_category": "${input.productCategory}",
  "internal_briefing": {
    "target_audience": "...",
    "hero_story": "...",
    "problem": "...",
    "solution": "...",
    "mission": "...",
    "usp_oneliner": "...",
    "material_facts": ["..."],
    "trust_facts": ["..."],
    "emotion": "...",
    "visual_mood": "...",
    "hooks": ["...", "...", "..."],
    "cta": "...",
    "claim_risk_level": "low|medium|high"
  },
  "recommended_reel_type": "${reelTypeLabel}",
  "scene_count": ${sceneCount},
  "global_style_prompt": "Vertical 9:16 premium Instagram Reel...(englischer Style-Prompt)",
  "scenes": [
    {
      "scene_number": 1,
      "scene_title": "...",
      "purpose": "...",
      "duration_seconds": 4,
      "recommended_model": "Higgsfield|Seedance Image-to-Video|Seedance Text-to-Video|Kling",
      "input_type": "image-to-video|text-to-video|hybrid",
      "use_product_image": true|false,
      "prompt": "...(englischer, copy-paste-fähiger Prompt für das AI-Video-Tool)...",
      "caption_overlay": "...(deutscher On-Screen-Text)..."
    }
  ],
  "caption_overlay_table": [
    { "scene_number": 1, "time_range": "0-4s", "caption": "..." }
  ],
  "hook_variants": ["...(deutsch)...", "..."],
  "token_saver_notes": ["...(deutsch)...", "..."]
}

WICHTIG:
- Genau ${sceneCount} Szenen erstellen
- Prompts auf ENGLISCH, Captions auf DEUTSCH
- Jede Szene 4 Sekunden
- Jeder Prompt muss eigenständig copy-paste-fähig sein (nicht auf Global Style verweisen)
- Sei kreativ bei den visuellen Beschreibungen, aber bleibe im Minilou-Stil
- Hooks müssen kurz, emotional und deutsch sein`;
}
