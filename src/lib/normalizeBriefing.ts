import { ProductInput, InternalBriefing } from './types';
import { checkClaims } from './claimSafety';

export function normalizeBriefing(input: ProductInput): InternalBriefing {
  const materialFacts = input.materialFacts
    .split(/[,;\n]/)
    .map((s) => s.trim())
    .filter(Boolean);

  const trustFacts = input.trustFacts
    .split(/[,;\n]/)
    .map((s) => s.trim())
    .filter(Boolean);

  const claimCheck = checkClaims(
    `${input.briefing} ${input.productDescription} ${input.mission}`,
    input.trustFacts
  );

  const problem = extractProblem(input.briefing, input.productDescription);
  const solution = extractSolution(input.briefing, input.productDescription, input.productName);

  const hooks = generateHooks(input);

  return {
    target_audience: input.targetAudience || 'Bewusste Eltern, die Wert auf natürliche, hochwertige Kinderprodukte legen',
    hero_story: extractHeroStory(input.briefing),
    problem,
    solution,
    mission: input.mission || `${input.brandName} steht für hochwertige, natürliche Produkte für Kinder.`,
    usp_oneliner: buildUSP(input),
    material_facts: materialFacts,
    trust_facts: [...claimCheck.safenedClaims, ...trustFacts.filter((f) => !claimCheck.safenedClaims.some((s) => s.toLowerCase().includes(f.toLowerCase())))],
    emotion: detectEmotion(input.briefing),
    visual_mood: 'Warm, ruhig, natürlich, taktil, premium boutique',
    hooks,
    cta: input.cta || 'Jetzt entdecken',
    claim_risk_level: claimCheck.riskLevel,
  };
}

function extractProblem(briefing: string, description: string): string {
  const combined = `${briefing} ${description}`.toLowerCase();
  if (combined.includes('problem')) {
    const match = briefing.match(/[Pp]roblem[:\s]+([^.!?]+[.!?])/);
    if (match) return match[1].trim();
  }
  if (combined.includes('plastik') || combined.includes('schadstoffe')) {
    return 'Konventionelle Produkte enthalten oft synthetische Materialien und fragwürdige Inhaltsstoffe.';
  }
  if (combined.includes('massenware') || combined.includes('billig')) {
    return 'Der Markt ist voll von kurzlebiger Massenware ohne Seele und Qualität.';
  }
  return '';
}

function extractSolution(briefing: string, description: string, productName: string): string {
  const combined = `${briefing} ${description}`.toLowerCase();
  if (combined.includes('lösung') || combined.includes('stattdessen') || combined.includes('alternative')) {
    const match = briefing.match(/[Ll]ösung[:\s]+([^.!?]+[.!?])/);
    if (match) return match[1].trim();
  }
  return `${productName} bietet eine durchdachte, hochwertige Alternative.`;
}

function extractHeroStory(briefing: string): string {
  if (briefing.length > 100) {
    const sentences = briefing.split(/[.!?]+/).filter(Boolean);
    return sentences.slice(0, 3).join('. ').trim() + '.';
  }
  return briefing;
}

function detectEmotion(briefing: string): string {
  const lower = briefing.toLowerCase();
  if (lower.includes('meditativ') || lower.includes('ruhig') || lower.includes('leise')) return 'Meditativ, still, geborgen';
  if (lower.includes('freude') || lower.includes('spielen') || lower.includes('entdecken')) return 'Freude, Neugier, Entdeckung';
  if (lower.includes('vertrauen') || lower.includes('sicher')) return 'Vertrauen, Sicherheit, Geborgenheit';
  if (lower.includes('stolz') || lower.includes('handwerk')) return 'Stolz, Handwerk, Tradition';
  return 'Wärme, Vertrauen, Natürlichkeit';
}

function buildUSP(input: ProductInput): string {
  const parts: string[] = [];
  if (input.materialFacts) parts.push(input.materialFacts.split(/[,;\n]/)[0].trim());
  if (input.mission) parts.push(input.mission.split(/[.!?]/)[0].trim());
  if (parts.length === 0) return `${input.productName} — natürlich, hochwertig, besonders.`;
  return `${input.productName} — ${parts.join('. ')}.`;
}

function generateHooks(input: ProductInput): string[] {
  const hooks: string[] = [];
  const { productName, productCategory } = input;
  const lower = `${input.briefing} ${input.productDescription}`.toLowerCase();

  if (lower.includes('problem') || lower.includes('plastik') || lower.includes('giftig')) {
    hooks.push(`Wusstest du, was in den meisten ${productCategory || 'Kinderprodukten'} steckt?`);
    hooks.push(`Die unbequeme Wahrheit über ${productCategory || 'Babyprodukte'}.`);
  }

  if (lower.includes('handgemacht') || lower.includes('handwerk') || lower.includes('handgestrickt')) {
    hooks.push(`Jedes Stück ein Unikat — so entsteht ${productName}.`);
  }

  if (lower.includes('holz') || lower.includes('natur') || lower.includes('kautschuk')) {
    hooks.push(`Was passiert, wenn man auf Plastik verzichtet?`);
  }

  hooks.push(`Das ist ${productName}. Und das steckt dahinter.`);
  hooks.push(`Warum immer mehr Eltern auf ${productName} setzen.`);
  hooks.push(`${productName} — weniger ist mehr.`);

  return hooks.slice(0, 5);
}
