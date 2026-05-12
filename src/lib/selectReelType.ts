import { ReelType } from './types';

interface KeywordGroup {
  type: ReelType;
  keywords: string[];
}

const KEYWORD_GROUPS: KeywordGroup[] = [
  {
    type: 'emotional-story',
    keywords: [
      'story', 'geschichte', 'gründer', 'ursprung', 'mission', 'handwerk',
      'herkunft', 'tradition', 'philosophie', 'vision', 'werte', 'familie',
      'generationen', 'großvater', 'großmutter', 'erinnerung', 'kindheit',
      'herzstück', 'seele', 'leidenschaft',
    ],
  },
  {
    type: 'problem-solution',
    keywords: [
      'problem', 'risiko', 'alternative', 'vergleich', 'lösung', 'gefahr',
      'plastik', 'schadstoffe', 'mikroplastik', 'giftig', 'billig', 'massenware',
      'konventionell', 'stattdessen', 'besser', 'sicher', 'vermeiden',
    ],
  },
  {
    type: 'material-texture',
    keywords: [
      'material', 'haptik', 'stoff', 'naturfaser', 'oberfläche', 'textur',
      'holz', 'wolle', 'baumwolle', 'leinen', 'kautschuk', 'alpaka',
      'kaschmir', 'seide', 'filz', 'leder', 'handgestrickt', 'gewebt',
      'naturkautschuk', 'weich', 'taktil',
    ],
  },
  {
    type: 'open-play-transformation',
    keywords: [
      'bauen', 'wandelbar', 'montessori', 'freies spiel', 'offenes spiel',
      'kreativität', 'konstruktion', 'fantasie', 'entdecken', 'erkunden',
      'verwandeln', 'transformation', 'modular', 'vielseitig', 'stapeln',
      'zusammenbauen', 'keine anleitung', 'keine regeln',
    ],
  },
  {
    type: 'gift-occasion',
    keywords: [
      'geschenk', 'geburt', 'taufe', 'geburtstag', 'anlass', 'weihnachten',
      'ostern', 'babyparty', 'willkommen', 'überraschung', 'verpackung',
      'unboxing', 'auspacken', 'schenken', 'mitbringsel',
    ],
  },
];

export function selectReelType(
  briefing: string,
  description: string,
  mission: string,
  requestedType: ReelType
): ReelType {
  if (requestedType !== 'auto') return requestedType;

  const combined = `${briefing} ${description} ${mission}`.toLowerCase();
  const scores = new Map<ReelType, number>();

  for (const group of KEYWORD_GROUPS) {
    let score = 0;
    for (const keyword of group.keywords) {
      if (combined.includes(keyword)) score++;
    }
    scores.set(group.type, score);
  }

  let best: ReelType = 'emotional-story';
  let bestScore = 0;
  for (const [type, score] of scores) {
    if (score > bestScore) {
      bestScore = score;
      best = type;
    }
  }

  return best;
}
