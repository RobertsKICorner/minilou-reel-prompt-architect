import { ReelType, Scene } from './types';
import { selectModel } from './selectModel';

interface ScenePlanInput {
  reelType: ReelType;
  sceneCount: number;
  productName: string;
  brandName: string;
  hasProductImage: boolean;
  briefing: string;
  problem: string;
  solution: string;
  mission: string;
  materialFacts: string[];
  trustFacts: string[];
  cta: string;
  hooks: string[];
}

interface SceneTemplate {
  title: string;
  purpose: string;
  isProductFocus: boolean;
  isSymbolic: boolean;
  captionDe: string;
}

function getEmotionalStoryScenes(input: ScenePlanInput): SceneTemplate[] {
  return [
    { title: 'Origin / Workshop', purpose: 'Show where the product comes from — hands, workshop, raw materials', isProductFocus: false, isSymbolic: true, captionDe: `So entsteht ${input.productName}.` },
    { title: 'Material Close-up', purpose: 'Tactile close-up of the material, texture, surface', isProductFocus: true, isSymbolic: false, captionDe: 'Echtes Material. Kein Kompromiss.' },
    { title: 'Product Hero', purpose: 'The product in a calm, beautiful setting — soft daylight, linen, wood', isProductFocus: true, isSymbolic: false, captionDe: `${input.productName} — mit Liebe gemacht.` },
    { title: 'Hands & Touch', purpose: 'Gentle hands touching, holding, or using the product', isProductFocus: true, isSymbolic: false, captionDe: 'Spürbar anders.' },
    { title: 'Mission Moment', purpose: 'The deeper meaning — why this product exists', isProductFocus: false, isSymbolic: true, captionDe: input.mission.split('.')[0] + '.' },
    { title: 'Product + Context', purpose: 'Product in a real nursery/playroom, calm styling', isProductFocus: true, isSymbolic: false, captionDe: 'Für die schönsten Momente.' },
    { title: 'Detail & Trust', purpose: 'Trust signals — certifications, quality details, labels', isProductFocus: true, isSymbolic: false, captionDe: input.trustFacts[0] || 'Geprüfte Qualität.' },
    { title: 'CTA / Endcard', purpose: 'Final packshot with brand, clean negative space for CTA', isProductFocus: true, isSymbolic: false, captionDe: input.cta },
  ];
}

function getProblemSolutionScenes(input: ScenePlanInput): SceneTemplate[] {
  return [
    { title: 'The Problem', purpose: 'Visual contrast — mass-produced, plastic, generic products', isProductFocus: false, isSymbolic: true, captionDe: input.problem || 'Plastik. Überall.' },
    { title: 'Contrast Transition', purpose: 'Symbolic shift from problem to solution — hands pushing away, light change', isProductFocus: false, isSymbolic: true, captionDe: 'Es gibt eine Alternative.' },
    { title: 'Product Reveal', purpose: 'The product appears — calm, beautiful, natural lighting', isProductFocus: true, isSymbolic: false, captionDe: `Das ist ${input.productName}.` },
    { title: 'Material Truth', purpose: 'Close-up of the real material — texture, grain, softness', isProductFocus: true, isSymbolic: false, captionDe: input.materialFacts[0] || 'Echte Materialien.' },
    { title: 'Trust & Facts', purpose: 'Certifications, test results, trust signals', isProductFocus: true, isSymbolic: false, captionDe: input.trustFacts[0] || 'Geprüft und sicher.' },
    { title: 'In Use', purpose: 'Product being gently used — hands, child, calm environment', isProductFocus: true, isSymbolic: false, captionDe: 'Sicher. Natürlich. Schön.' },
    { title: 'Mission', purpose: 'The deeper purpose behind the brand', isProductFocus: false, isSymbolic: true, captionDe: input.mission.split('.')[0] + '.' },
    { title: 'CTA / Endcard', purpose: 'Final packshot with brand', isProductFocus: true, isSymbolic: false, captionDe: input.cta },
  ];
}

function getMaterialTextureScenes(input: ScenePlanInput): SceneTemplate[] {
  return [
    { title: 'Raw Material', purpose: 'The raw material in nature — tree, fiber, wool, field', isProductFocus: false, isSymbolic: true, captionDe: 'Alles beginnt hier.' },
    { title: 'Crafting Process', purpose: 'Hands working with the material — cutting, stitching, shaping', isProductFocus: false, isSymbolic: true, captionDe: 'Von Hand. Mit Sorgfalt.' },
    { title: 'Extreme Close-up', purpose: 'Macro shot of the material surface — grain, weave, texture', isProductFocus: true, isSymbolic: false, captionDe: `Fühle den Unterschied.` },
    { title: 'Product Full', purpose: 'The finished product — beautiful, styled, daylight', isProductFocus: true, isSymbolic: false, captionDe: `${input.productName}.` },
    { title: 'Touch & Feel', purpose: 'Hands gently touching the product surface', isProductFocus: true, isSymbolic: false, captionDe: 'So fühlt sich Qualität an.' },
    { title: 'Context Scene', purpose: 'Product in a natural home environment', isProductFocus: true, isSymbolic: false, captionDe: 'Für Zuhause gemacht.' },
    { title: 'Trust Detail', purpose: 'Label, certification, or quality detail close-up', isProductFocus: true, isSymbolic: false, captionDe: input.trustFacts[0] || 'Geprüfte Qualität.' },
    { title: 'CTA / Endcard', purpose: 'Final packshot', isProductFocus: true, isSymbolic: false, captionDe: input.cta },
  ];
}

function getOpenPlayScenes(input: ScenePlanInput): SceneTemplate[] {
  return [
    { title: 'Still Life', purpose: 'The toy pieces arranged beautifully, overhead — potential energy', isProductFocus: true, isSymbolic: false, captionDe: 'Keine Anleitung. Keine Regeln.' },
    { title: 'First Touch', purpose: 'Small hands reaching for the pieces, picking them up', isProductFocus: true, isSymbolic: false, captionDe: 'Einfach anfangen.' },
    { title: 'Building / Play', purpose: 'Creative construction, stacking, combining — transformation', isProductFocus: true, isSymbolic: false, captionDe: `${input.productName} — unendliche Möglichkeiten.` },
    { title: 'Surprise Result', purpose: 'The finished creation — unexpected, creative, personal', isProductFocus: true, isSymbolic: false, captionDe: 'Jedes Kind baut anders.' },
    { title: 'Material Quality', purpose: 'Close-up of wood grain, fabric, natural materials', isProductFocus: true, isSymbolic: false, captionDe: input.materialFacts[0] || 'Echtes Holz. Echte Qualität.' },
    { title: 'Generational', purpose: 'The same toy across ages — timeless design', isProductFocus: false, isSymbolic: true, captionDe: 'Ein Spielzeug für Generationen.' },
    { title: 'Detail / Trust', purpose: 'Quality details, certifications', isProductFocus: true, isSymbolic: false, captionDe: input.trustFacts[0] || 'Nachhaltig und sicher.' },
    { title: 'CTA / Endcard', purpose: 'Final styled shot with brand', isProductFocus: true, isSymbolic: false, captionDe: input.cta },
  ];
}

function getGiftOccasionScenes(input: ScenePlanInput): SceneTemplate[] {
  return [
    { title: 'Gift Wrapped', purpose: 'Beautiful packaging, ribbon, wrapping — anticipation', isProductFocus: true, isSymbolic: false, captionDe: 'Ein Geschenk, das bleibt.' },
    { title: 'Unboxing', purpose: 'Gentle hands opening the packaging — reveal moment', isProductFocus: true, isSymbolic: false, captionDe: 'Dieser Moment.' },
    { title: 'Product Reveal', purpose: 'The product fully visible — beauty shot, daylight', isProductFocus: true, isSymbolic: false, captionDe: `${input.productName}.` },
    { title: 'Material Close-up', purpose: 'Texture, quality, detail — what makes it special', isProductFocus: true, isSymbolic: false, captionDe: input.materialFacts[0] || 'Qualität, die man fühlt.' },
    { title: 'Emotional Moment', purpose: 'The gift being received — joy, tenderness, connection', isProductFocus: false, isSymbolic: true, captionDe: 'Für die Menschen, die uns am Herzen liegen.' },
    { title: 'In Context', purpose: 'The product in its new home — nursery, shelf, child\'s hands', isProductFocus: true, isSymbolic: false, captionDe: 'Angekommen.' },
    { title: 'Trust', purpose: 'Quality signals and brand values', isProductFocus: true, isSymbolic: false, captionDe: input.trustFacts[0] || 'Mit Liebe ausgewählt.' },
    { title: 'CTA / Endcard', purpose: 'Final shot with gift context', isProductFocus: true, isSymbolic: false, captionDe: input.cta },
  ];
}

function getScenesForType(type: ReelType, input: ScenePlanInput): SceneTemplate[] {
  switch (type) {
    case 'emotional-story': return getEmotionalStoryScenes(input);
    case 'problem-solution': return getProblemSolutionScenes(input);
    case 'material-texture': return getMaterialTextureScenes(input);
    case 'open-play-transformation': return getOpenPlayScenes(input);
    case 'gift-occasion': return getGiftOccasionScenes(input);
    default: return getEmotionalStoryScenes(input);
  }
}

export function generateScenePlan(input: ScenePlanInput): Omit<Scene, 'prompt'>[] {
  const templates = getScenesForType(input.reelType, input);
  const selected = selectScenes(templates, input.sceneCount);

  return selected.map((template, index) => {
    const isLast = index === selected.length - 1;
    const modelInfo = selectModel(
      template.title,
      template.purpose,
      input.hasProductImage && template.isProductFocus,
      isLast
    );

    return {
      scene_number: index + 1,
      scene_title: template.title,
      purpose: template.purpose,
      duration_seconds: 4,
      recommended_model: modelInfo.model,
      input_type: modelInfo.inputType,
      use_product_image: modelInfo.useProductImage,
      caption_overlay: template.captionDe,
    };
  });
}

function selectScenes(templates: SceneTemplate[], count: number): SceneTemplate[] {
  if (templates.length <= count) return templates;

  const result: SceneTemplate[] = [templates[0]];
  const last = templates[templates.length - 1];
  const middle = templates.slice(1, -1);

  const needed = count - 2;
  const step = middle.length / needed;
  for (let i = 0; i < needed; i++) {
    result.push(middle[Math.floor(i * step)]);
  }
  result.push(last);

  return result;
}
