const RISKY_CLAIMS = [
  { pattern: /hypoallergen/i, safe: 'hypoallergen (laut Hersteller)' },
  { pattern: /schadstofffrei/i, safe: 'auf Schadstofffreiheit geprüft (laut Hersteller)' },
  { pattern: /frei von chemie/i, safe: 'ohne synthetische Zusätze (laut Hersteller)' },
  { pattern: /bpa[- ]?frei/i, safe: 'BPA-frei (laut Hersteller)' },
  { pattern: /pvc[- ]?frei/i, safe: 'PVC-frei (laut Hersteller)' },
  { pattern: /phthalat[- ]?frei/i, safe: 'Phthalat-frei (laut Hersteller)' },
  { pattern: /fsc[- ]?zertifiziert/i, safe: 'FSC-zertifiziert (laut Hersteller)' },
  { pattern: /handgemacht/i, safe: 'handgemacht (laut Hersteller)' },
  { pattern: /fair produziert/i, safe: 'fair produziert (laut Hersteller)' },
  { pattern: /pädagogisch wertvoll/i, safe: 'pädagogisch wertvoll (laut Hersteller)' },
  { pattern: /biologisch abbaubar/i, safe: 'biologisch abbaubar (laut Hersteller)' },
  { pattern: /medizinisch sicher/i, safe: 'medizinisch sicher (laut Hersteller)' },
];

export interface ClaimCheckResult {
  riskLevel: 'low' | 'medium' | 'high';
  flaggedClaims: string[];
  safenedClaims: string[];
}

export function checkClaims(text: string, trustFacts: string): ClaimCheckResult {
  const flaggedClaims: string[] = [];
  const safenedClaims: string[] = [];
  const combined = `${text} ${trustFacts}`.toLowerCase();

  for (const claim of RISKY_CLAIMS) {
    if (claim.pattern.test(combined)) {
      const isExplicitlyStated = claim.pattern.test(trustFacts);
      if (isExplicitlyStated) {
        safenedClaims.push(claim.safe);
      } else {
        flaggedClaims.push(claim.safe);
      }
    }
  }

  const riskLevel =
    flaggedClaims.length > 3 ? 'high' : flaggedClaims.length > 0 ? 'medium' : 'low';

  return { riskLevel, flaggedClaims, safenedClaims };
}
