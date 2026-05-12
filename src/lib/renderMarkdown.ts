import { PromptPackage } from './types';

export function renderMarkdown(pkg: PromptPackage): string {
  const lines: string[] = [];

  lines.push(`# ${pkg.brand_name} — ${pkg.product_name}`);
  lines.push(`**Kategorie:** ${pkg.product_category}`);
  lines.push(`**Reel-Typ:** ${pkg.recommended_reel_type}`);
  lines.push(`**Szenen:** ${pkg.scene_count}`);
  lines.push('');

  lines.push('---');
  lines.push('');

  // Internal Briefing
  lines.push('## Internes Briefing');
  lines.push('');
  lines.push(`**Zielgruppe:** ${pkg.internal_briefing.target_audience}`);
  lines.push(`**Hero-Story:** ${pkg.internal_briefing.hero_story}`);
  if (pkg.internal_briefing.problem) lines.push(`**Problem:** ${pkg.internal_briefing.problem}`);
  if (pkg.internal_briefing.solution) lines.push(`**Lösung:** ${pkg.internal_briefing.solution}`);
  lines.push(`**Mission:** ${pkg.internal_briefing.mission}`);
  lines.push(`**USP:** ${pkg.internal_briefing.usp_oneliner}`);
  lines.push(`**Emotion:** ${pkg.internal_briefing.emotion}`);
  lines.push(`**Visueller Mood:** ${pkg.internal_briefing.visual_mood}`);
  lines.push(`**CTA:** ${pkg.internal_briefing.cta}`);
  lines.push(`**Claim-Risiko:** ${pkg.internal_briefing.claim_risk_level}`);
  lines.push('');

  if (pkg.internal_briefing.material_facts.length > 0) {
    lines.push('**Material-Fakten:**');
    pkg.internal_briefing.material_facts.forEach((f) => lines.push(`- ${f}`));
    lines.push('');
  }

  if (pkg.internal_briefing.trust_facts.length > 0) {
    lines.push('**Trust-Fakten:**');
    pkg.internal_briefing.trust_facts.forEach((f) => lines.push(`- ${f}`));
    lines.push('');
  }

  lines.push('---');
  lines.push('');

  // Hook Variants
  lines.push('## Hook-Varianten');
  lines.push('');
  pkg.hook_variants.forEach((h, i) => lines.push(`${i + 1}. ${h}`));
  lines.push('');

  lines.push('---');
  lines.push('');

  // Global Style Prompt
  lines.push('## Global Style Prompt');
  lines.push('');
  lines.push('```');
  lines.push(pkg.global_style_prompt);
  lines.push('```');
  lines.push('');

  lines.push('---');
  lines.push('');

  // Scene Overview Table
  lines.push('## Szenenübersicht');
  lines.push('');
  lines.push('| # | Titel | Modell | Input-Typ | Dauer | Produktbild |');
  lines.push('|---|-------|--------|-----------|-------|-------------|');
  pkg.scenes.forEach((s) => {
    lines.push(
      `| ${s.scene_number} | ${s.scene_title} | ${s.recommended_model} | ${s.input_type} | ${s.duration_seconds}s | ${s.use_product_image ? 'Ja' : 'Nein'} |`
    );
  });
  lines.push('');

  lines.push('---');
  lines.push('');

  // Individual Scene Prompts
  lines.push('## Szenen-Prompts');
  lines.push('');

  pkg.scenes.forEach((s) => {
    lines.push(`### Szene ${s.scene_number} — ${s.scene_title}`);
    lines.push('');
    lines.push(`**Modell:** ${s.recommended_model}`);
    lines.push(`**Inputtyp:** ${s.input_type}`);
    lines.push(`**Dauer:** ${s.duration_seconds} Sekunden`);
    lines.push('');
    lines.push('**Prompt:**');
    lines.push('```');
    lines.push(s.prompt);
    lines.push('```');
    lines.push('');
    lines.push(`**Caption overlay later:** ${s.caption_overlay}`);
    lines.push('');
    lines.push('---');
    lines.push('');
  });

  // Caption Overlay Table
  lines.push('## Caption-Overlay-Tabelle');
  lines.push('');
  lines.push('| Szene | Zeitraum | Caption |');
  lines.push('|-------|----------|---------|');
  pkg.caption_overlay_table.forEach((c) => {
    lines.push(`| ${c.scene_number} | ${c.time_range} | ${c.caption} |`);
  });
  lines.push('');

  lines.push('---');
  lines.push('');

  // Token Saver Notes
  lines.push('## Token-Spar-Hinweise');
  lines.push('');
  pkg.token_saver_notes.forEach((n) => lines.push(`- ${n}`));
  lines.push('');

  return lines.join('\n');
}
