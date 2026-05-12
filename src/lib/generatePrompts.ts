import { ProductInput, PromptPackage, Scene, CaptionOverlay, VideoReference } from './types';
import { normalizeBriefing } from './normalizeBriefing';
import { selectReelType } from './selectReelType';
import { selectSceneCount } from './selectSceneCount';
import { generateScenePlan } from './generateScenePlan';
import { REEL_TYPE_LABELS } from './types';

const GLOBAL_STYLE_PROMPT = `Vertical 9:16 premium Instagram Reel for a boutique children's shop. Warm, natural, calm, premium and trustworthy aesthetic. Use soft daylight, beige and cream tones, unbleached linen, light wood, muted organic colors, tactile close-ups and calm camera movement. Keep the mood intimate and refined. Avoid loud toy-commercial energy, avoid bright plastic colors unless used intentionally in a contrast scene, avoid clutter, avoid hyperactive edits, avoid fantasy aesthetics, avoid over-glossy AI surfaces. Show hands instead of faces when possible. Do not add text inside the video. Leave clean negative space for later caption overlays.`;

const PRODUCT_IMAGE_DIRECTIVE = `Use the uploaded product image as the exact visual reference. Do not change the product's shape, color, material, stitching, texture, wood grain, fabric color, logo, packaging, size, proportions, or visible details. Keep the product commercially usable and realistic.`;

export function generatePromptPackage(input: ProductInput, videoReferences?: VideoReference[]): PromptPackage {
  const briefing = normalizeBriefing(input);
  const reelType = selectReelType(input.briefing, input.productDescription, input.mission, input.reelType);
  const sceneCount = selectSceneCount(input.tokenMode);
  const hasProductImage = input.productImages.length > 0;

  const scenePlan = generateScenePlan({
    reelType,
    sceneCount,
    productName: input.productName,
    brandName: input.brandName,
    hasProductImage,
    briefing: input.briefing,
    problem: briefing.problem,
    solution: briefing.solution,
    mission: briefing.mission,
    materialFacts: briefing.material_facts,
    trustFacts: briefing.trust_facts,
    cta: briefing.cta,
    hooks: briefing.hooks,
  });

  const videoStyleSuffix = videoReferences && videoReferences.length > 0
    ? '\n\n[Visual reference style]\n' + videoReferences.map((vr) => vr.style_extract).join('\n')
    : '';

  const scenes: Scene[] = scenePlan.map((scene) => ({
    ...scene,
    prompt: buildScenePrompt(scene, input, hasProductImage) + videoStyleSuffix,
  }));

  const captionTable: CaptionOverlay[] = scenes.map((scene, i) => {
    const start = i * 4;
    return {
      scene_number: scene.scene_number,
      time_range: `${start}-${start + scene.duration_seconds}s`,
      caption: scene.caption_overlay,
    };
  });

  const tokenSaverNotes = generateTokenSaverNotes(input, scenes);

  return {
    brand_name: input.brandName,
    product_name: input.productName,
    product_category: input.productCategory,
    internal_briefing: briefing,
    recommended_reel_type: REEL_TYPE_LABELS[reelType] || reelType,
    scene_count: scenes.length,
    global_style_prompt: GLOBAL_STYLE_PROMPT,
    scenes,
    caption_overlay_table: captionTable,
    hook_variants: briefing.hooks,
    token_saver_notes: tokenSaverNotes,
    video_references: videoReferences && videoReferences.length > 0 ? videoReferences : undefined,
  };
}

function buildScenePrompt(
  scene: Omit<Scene, 'prompt'>,
  input: ProductInput,
  hasProductImage: boolean
): string {
  const parts: string[] = [];

  parts.push(`[Scene ${scene.scene_number}: ${scene.scene_title}]`);
  parts.push('');

  if (scene.use_product_image && hasProductImage) {
    parts.push(PRODUCT_IMAGE_DIRECTIVE);
    parts.push('');
  }

  parts.push(buildVisualDescription(scene, input));
  parts.push('');

  parts.push('Camera: Slow, calm movement. Gentle dolly or subtle push-in. No fast cuts, no shaky cam.');
  parts.push('');
  parts.push('Lighting: Soft, natural daylight. Warm tones. No harsh shadows, no studio flash look.');
  parts.push('');
  parts.push('Color palette: Cream, beige, sand, linen, light wood, muted organic greens. No neon, no bright plastic colors.');
  parts.push('');
  parts.push('Do not add text inside the video. Leave clean negative space for later caption overlays.');
  parts.push('');
  parts.push(`Duration: ${scene.duration_seconds} seconds.`);
  parts.push(`Aspect ratio: 9:16 vertical.`);

  return parts.join('\n');
}

function buildVisualDescription(
  scene: Omit<Scene, 'prompt'>,
  input: ProductInput
): string {
  const title = scene.scene_title.toLowerCase();

  if (title.includes('origin') || title.includes('workshop') || title.includes('crafting')) {
    return `A serene workshop or artisan space. Hands carefully working with raw ${input.materialFacts || 'natural materials'}. Warm daylight streaming through a window. Focus on the craft process — shaping, stitching, sanding, or assembling. The mood is meditative and unhurried. The space is clean, simple, and authentic — not staged or overly styled.`;
  }

  if (title.includes('raw material')) {
    return `Close-up of the raw material in its natural state — ${input.materialFacts || 'wood, fiber, natural material'}. Show the organic texture, grain, or fiber structure. The material is beautiful in its raw form. Soft macro lens, shallow depth of field. Natural outdoor or workshop setting.`;
  }

  if (title.includes('problem') || title.includes('contrast')) {
    return `A visual contrast scene showing generic, mass-produced products — plastic, synthetic, uniform. Muted, slightly desaturated colors to convey the problem. No specific brand logos visible. The mood is slightly uneasy but not aggressive. Think editorial, not dramatic.`;
  }

  if (title.includes('transition')) {
    return `A symbolic transition moment. A hand gently pushes something away, or light shifts from cool to warm. The visual language says: "there is a better way." Calm, deliberate movement. The frame clears to make space for the product reveal.`;
  }

  if (title.includes('close-up') || title.includes('extreme close') || title.includes('material close') || title.includes('material truth') || title.includes('material quality')) {
    return `Extreme close-up of ${input.productName}. Show the surface texture in detail — ${input.materialFacts || 'the material grain, weave, or surface'}. Macro lens, very shallow depth of field. The viewer should almost feel the texture. Soft daylight. The product rests on natural linen or light wood.`;
  }

  if (title.includes('product hero') || title.includes('product reveal') || title.includes('product full')) {
    return `${input.productName} by ${input.brandName}, beautifully styled on a clean surface — natural linen, light wood, or warm cream background. Soft daylight from the side. The product is the clear hero. No clutter, no distractions. Premium boutique aesthetic. Gentle push-in camera movement.`;
  }

  if (title.includes('hands') || title.includes('touch') || title.includes('first touch')) {
    return `Gentle adult or child hands touching, holding, or interacting with ${input.productName}. Focus on the tactile experience — fingers on the surface, the weight in the hand, the texture against skin. Close-up framing. Warm, intimate mood. Show hands, not faces.`;
  }

  if (title.includes('building') || title.includes('play') || title.includes('surprise')) {
    return `${input.productName} being used creatively — building, stacking, combining, transforming. Show the process of open-ended play. Hands exploring, constructing, discovering. The camera follows the creative process. Calm energy, no rushing. Natural playroom or nursery setting.`;
  }

  if (title.includes('gift') || title.includes('unboxing')) {
    return `Beautiful gift packaging of ${input.productName}. Gentle hands carefully unwrapping or revealing the product. The packaging is as considered as the product — kraft paper, cotton ribbon, minimal design. The moment of reveal is tender and special. Warm daylight.`;
  }

  if (title.includes('in use') || title.includes('context') || title.includes('in context')) {
    return `${input.productName} in a real, lived-in but beautiful home setting — a nursery, a playroom, or a child's shelf. The product belongs naturally in this space. Warm daylight, calm atmosphere. Life is happening gently around the product.`;
  }

  if (title.includes('mission') || title.includes('emotional') || title.includes('generational')) {
    return `A symbolic, emotional scene that represents the deeper purpose of ${input.brandName}. ${input.mission ? input.mission.split('.')[0] + '.' : 'A moment of connection, care, or meaning.'} This scene is about feeling, not product. Warm, soft, cinematic. Could show nature, hands connecting, or a quiet meaningful moment.`;
  }

  if (title.includes('trust') || title.includes('detail') || title.includes('still life')) {
    return `Close-up detail of ${input.productName} showing quality markers — stitching, grain, label, certification stamp, or material edge. The details that signal: this was made with care. Clean, macro-style framing on a natural surface.`;
  }

  if (title.includes('cta') || title.includes('endcard') || title.includes('packshot')) {
    return `Final beauty shot of ${input.productName} by ${input.brandName}. Clean, centered composition. Soft daylight, premium styling. Plenty of clean negative space at the top and bottom for caption overlay and CTA text. The product looks its absolute best. This is the "buy this" moment.`;
  }

  return `A calm, premium scene featuring ${input.productName}. Natural materials, soft daylight, warm tones. Clean composition with negative space for caption overlays. Premium boutique aesthetic aligned with ${input.brandName} brand values.`;
}

function generateTokenSaverNotes(input: ProductInput, scenes: Scene[]): string[] {
  const notes: string[] = [];

  const textToVideoCount = scenes.filter((s) => s.input_type === 'text-to-video').length;
  if (textToVideoCount > 0) {
    notes.push(`${textToVideoCount} Szene(n) als text-to-video — kein Produktbild nötig, spart Upload-Budget.`);
  }

  if (input.tokenMode === 'low') {
    notes.push('Low-Token-Modus: 4 Szenen à 4 Sekunden = 16 Sekunden Gesamtlänge. Ideal für schnelle Tests.');
  }

  const higgsCount = scenes.filter((s) => s.recommended_model === 'Higgsfield').length;
  if (higgsCount > 0) {
    notes.push(`${higgsCount} Szene(n) für Higgsfield empfohlen — oft günstigere Credits als Kling/Seedance.`);
  }

  notes.push('Tipp: Generiere zuerst die text-to-video Szenen, um Budget zu testen, bevor du image-to-video Szenen generierst.');
  notes.push('Captions immer nachträglich in CapCut, Canva oder Final Cut setzen — AI-generierter Text im Video ist oft fehlerhaft.');

  return notes;
}
