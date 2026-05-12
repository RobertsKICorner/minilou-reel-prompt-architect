export interface VideoReferenceScene {
  timestamp: string;
  description: string;
  camera_movement: string;
  lighting: string;
  color_palette: string;
  subject: string;
  mood: string;
  estimated_duration: string;
  suggested_prompt: string;
}

export interface VideoReferenceAnalysis {
  filename: string;
  total_scenes: number;
  overall_style: string;
  overall_mood: string;
  overall_pacing: string;
  scenes: VideoReferenceScene[];
  style_prompt_extract: string;
}

export function analyzeVideoFromDescription(
  filename: string,
  userDescription: string
): VideoReferenceAnalysis {
  const scenes = parseUserDescription(filename, userDescription);

  const moods = scenes.map((s) => s.mood).filter(Boolean);
  const cameras = scenes.map((s) => s.camera_movement).filter(Boolean);

  return {
    filename,
    total_scenes: scenes.length,
    overall_style: extractOverallStyle(userDescription),
    overall_mood: moods.length > 0 ? moods[0] : 'Calm, warm, natural',
    overall_pacing: detectPacing(userDescription, scenes.length),
    scenes,
    style_prompt_extract: buildStyleExtract(userDescription, scenes),
  };
}

function parseUserDescription(
  filename: string,
  description: string
): VideoReferenceScene[] {
  const blocks = description
    .split(/(?:szene|scene|shot|schnitt|cut|---|\n\n)/i)
    .map((b) => b.trim())
    .filter((b) => b.length > 20);

  if (blocks.length === 0) {
    return [
      {
        timestamp: '0:00-0:04',
        description: description.trim(),
        camera_movement: detectCamera(description),
        lighting: detectLighting(description),
        color_palette: detectColors(description),
        subject: detectSubject(description),
        mood: detectMood(description),
        estimated_duration: '4s',
        suggested_prompt: buildSuggestedPrompt(description),
      },
    ];
  }

  return blocks.map((block, i) => ({
    timestamp: `${i * 4}:${String((i * 4) % 60).padStart(2, '0')}-${(i + 1) * 4}:${String(((i + 1) * 4) % 60).padStart(2, '0')}`,
    description: block,
    camera_movement: detectCamera(block),
    lighting: detectLighting(block),
    color_palette: detectColors(block),
    subject: detectSubject(block),
    mood: detectMood(block),
    estimated_duration: '4s',
    suggested_prompt: buildSuggestedPrompt(block),
  }));
}

function detectCamera(text: string): string {
  const lower = text.toLowerCase();
  if (lower.includes('zoom')) return 'Slow zoom-in';
  if (lower.includes('dolly') || lower.includes('fahr')) return 'Dolly / tracking shot';
  if (lower.includes('pan') || lower.includes('schwenk')) return 'Slow pan';
  if (lower.includes('static') || lower.includes('still') || lower.includes('statisch')) return 'Static / locked';
  if (lower.includes('orbit') || lower.includes('kreisen')) return 'Gentle orbit';
  if (lower.includes('push') || lower.includes('näher')) return 'Subtle push-in';
  if (lower.includes('aerial') || lower.includes('drone') || lower.includes('oben')) return 'Overhead / top-down';
  return 'Gentle push-in or slow dolly';
}

function detectLighting(text: string): string {
  const lower = text.toLowerCase();
  if (lower.includes('golden hour') || lower.includes('goldene stunde')) return 'Golden hour, warm side light';
  if (lower.includes('backlight') || lower.includes('gegenlicht')) return 'Soft backlight with warm fill';
  if (lower.includes('studio')) return 'Soft studio light, diffused';
  if (lower.includes('fenster') || lower.includes('window')) return 'Natural window light, soft';
  if (lower.includes('dunkel') || lower.includes('dark') || lower.includes('moody')) return 'Low-key, moody, warm highlights';
  return 'Soft natural daylight, warm tones';
}

function detectColors(text: string): string {
  const lower = text.toLowerCase();
  const colors: string[] = [];
  if (lower.includes('beige') || lower.includes('sand')) colors.push('beige', 'sand');
  if (lower.includes('creme') || lower.includes('cream')) colors.push('cream');
  if (lower.includes('holz') || lower.includes('wood')) colors.push('light wood');
  if (lower.includes('grün') || lower.includes('green')) colors.push('muted green');
  if (lower.includes('leinen') || lower.includes('linen')) colors.push('linen');
  if (lower.includes('weiß') || lower.includes('white')) colors.push('off-white');
  if (lower.includes('braun') || lower.includes('brown')) colors.push('warm brown');
  if (colors.length > 0) return colors.join(', ');
  return 'Cream, beige, sand, linen, muted organic tones';
}

function detectSubject(text: string): string {
  const lower = text.toLowerCase();
  if (lower.includes('hand') || lower.includes('hände')) return 'Hands interacting with product';
  if (lower.includes('kind') || lower.includes('child') || lower.includes('baby')) return 'Child or baby (no face visible)';
  if (lower.includes('produkt') || lower.includes('product')) return 'Product hero shot';
  if (lower.includes('material') || lower.includes('textur')) return 'Material / texture detail';
  if (lower.includes('werkstatt') || lower.includes('workshop')) return 'Workshop / crafting scene';
  if (lower.includes('natur') || lower.includes('nature') || lower.includes('landschaft')) return 'Nature / landscape';
  return 'Product or lifestyle scene';
}

function detectMood(text: string): string {
  const lower = text.toLowerCase();
  if (lower.includes('meditativ') || lower.includes('still') || lower.includes('ruhig')) return 'Meditative, still, calm';
  if (lower.includes('warm') || lower.includes('gemütlich') || lower.includes('cozy')) return 'Warm, cozy, intimate';
  if (lower.includes('verspielt') || lower.includes('playful')) return 'Gently playful, curious';
  if (lower.includes('stolz') || lower.includes('pride') || lower.includes('proud')) return 'Proud, craftsmanship, tradition';
  if (lower.includes('emotional') || lower.includes('berührend')) return 'Emotional, tender, touching';
  return 'Calm, warm, trustworthy';
}

function detectPacing(text: string, sceneCount: number): string {
  const lower = text.toLowerCase();
  if (lower.includes('schnell') || lower.includes('fast') || lower.includes('dynamisch')) return 'Dynamic (not recommended for Minilou)';
  if (sceneCount > 6) return 'Medium — multiple scenes, keep each calm';
  return 'Slow, meditative, unhurried';
}

function buildSuggestedPrompt(text: string): string {
  const camera = detectCamera(text);
  const lighting = detectLighting(text);
  const colors = detectColors(text);
  const mood = detectMood(text);

  return [
    text.split('.')[0].trim() + '.',
    '',
    `Camera: ${camera}.`,
    `Lighting: ${lighting}.`,
    `Color palette: ${colors}.`,
    `Mood: ${mood}.`,
    '',
    'Do not add text inside the video. Leave clean negative space for later caption overlays.',
    'Duration: 4 seconds. Aspect ratio: 9:16 vertical.',
  ].join('\n');
}

function extractOverallStyle(description: string): string {
  const lower = description.toLowerCase();
  const traits: string[] = [];

  if (lower.includes('premium') || lower.includes('hochwertig')) traits.push('premium');
  if (lower.includes('boutique')) traits.push('boutique');
  if (lower.includes('minimal') || lower.includes('reduziert')) traits.push('minimalist');
  if (lower.includes('natürlich') || lower.includes('natural')) traits.push('natural');
  if (lower.includes('handwerk') || lower.includes('craft') || lower.includes('artisan')) traits.push('artisanal');
  if (lower.includes('skandinavisch') || lower.includes('scandi')) traits.push('Scandinavian');

  if (traits.length === 0) traits.push('warm', 'natural', 'premium');

  return traits.join(', ');
}

function buildStyleExtract(description: string, scenes: VideoReferenceScene[]): string {
  const style = extractOverallStyle(description);
  const primaryMood = scenes[0]?.mood || 'Calm, warm, natural';
  const primaryLighting = scenes[0]?.lighting || 'Soft natural daylight';
  const primaryCamera = scenes[0]?.camera_movement || 'Gentle push-in';
  const primaryColors = scenes[0]?.color_palette || 'Cream, beige, sand';

  return [
    `Reference style: ${style}.`,
    `Mood: ${primaryMood}.`,
    `Camera movement: ${primaryCamera}.`,
    `Lighting: ${primaryLighting}.`,
    `Color palette: ${primaryColors}.`,
    '',
    'Apply this visual language consistently across all scenes.',
    'Keep the pacing slow and meditative. No fast cuts.',
    'Do not add text inside the video.',
  ].join('\n');
}
