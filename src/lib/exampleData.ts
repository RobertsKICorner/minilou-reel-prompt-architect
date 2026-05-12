import { ProductInput } from './types';

type ExampleInput = Omit<ProductInput, 'productImages' | 'additionalImages'>;

export const EXAMPLES: Record<string, ExampleInput> = {
  hevea: {
    productName: 'HEVEA Naturschnuller',
    brandName: 'Minilou',
    productCategory: 'Babyprodukte / Schnuller',
    productDescription:
      'Plastikfreier Babyschnuller aus 100 % Naturkautschuk vom Hevea-Baum. Einteilig gefertigt, ohne Nähte, ohne Klebestellen. Weich, flexibel, natürlich.',
    briefing:
      'Problem: Plastik, BPA, Phthalate und Mikroplastik sind im Babyalltag allgegenwärtig — in Schnullern, Beißringen, Spielzeug. Viele Eltern wissen nicht, was ihre Kinder täglich in den Mund nehmen. Lösung: HEVEA-Schnuller aus 100 % Naturkautschuk, gewonnen vom Hevea-Baum. Skandinavisches Design, einteilig gefertigt, keine Nähte, keine Klebestellen, keine versteckten Schadstoffe. Ruhig, vertrauensvoll, klar.',
    mission:
      'Babys verdienen das Reinste. HEVEA ersetzt Plastik durch Natur — ohne Kompromisse bei Sicherheit und Design.',
    materialFacts: '100 % Naturkautschuk vom Hevea-Baum; einteilig gefertigt; keine Nähte; keine Klebestellen',
    trustFacts: 'BPA-frei; Phthalat-frei; PVC-frei; biologisch abbaubar; skandinavisches Design',
    targetAudience:
      'Bewusste Eltern, die Plastik im Babyalltag vermeiden wollen. Skandinavien-affin, Natur-liebend, qualitätsbewusst.',
    cta: 'Jetzt plastikfrei starten — bei Minilou',
    language: 'Deutsch',
    tokenMode: 'medium',
    reelType: 'auto',
  },
  trigonos: {
    productName: 'TRIGONOS Holzbaukasten',
    brandName: 'Minilou',
    productCategory: 'Holzspielzeug / Konstruktionsspielzeug',
    productDescription:
      'Offenes Holzspielzeug aus Katalonien. Holzstäbe, Klötze, Stoffe — keine Anleitung, keine Regeln, kein Bildschirm. Ein Spielzeug für Generationen.',
    briefing:
      'Geschichte: Ein Großvater erinnert sich an einen alten Holzklotz aus seiner Kindheit. Kein Plastik, kein Bildschirm, keine Anleitung. Einfach ein Stück Holz und Fantasie. TRIGONOS bringt dieses Gefühl zurück: offenes Spielzeug aus Holzstäben, Klötzen und Stoffen. Kinder bauen, was sie wollen. Keine Regeln, keine Limits. Ein Spielzeug, das Generationen überdauert.',
    mission:
      'Freies Spiel braucht keine Anleitung. TRIGONOS gibt Kindern Raum, ihre eigene Welt zu bauen.',
    materialFacts: 'Massivholz aus nachhaltiger Forstwirtschaft; Baumwollstoffe; Metallverbinder',
    trustFacts: 'FSC-zertifiziert; handgemacht in Katalonien; keine Elektronik; keine Batterien',
    targetAudience:
      'Montessori-affine Eltern, Waldorf-Pädagogen, Großeltern, die zeitloses Spielzeug suchen.',
    cta: 'Entdecke TRIGONOS — bei Minilou',
    language: 'Deutsch',
    tokenMode: 'medium',
    reelType: 'auto',
  },
  alpaka: {
    productName: 'Alpaka Bär',
    brandName: 'Minilou',
    productCategory: 'Kuscheltiere / Handgemachte Stofftiere',
    productDescription:
      'Handgemachter Alpaka-Bär von Lero Lero. 100 % Alpakawolle, weich, ruhig, taktil. Handgestrickt in Cusco, Peru.',
    briefing:
      'Jeder Alpaka Bär wird von Hand gestrickt in Cusco, Peru. 100 % Alpakawolle — unglaublich weich, hypoallergen, temperaturregulierend. Der Bär ist kein Massenprodukt, sondern ein Stück Handwerk mit Seele. Pro verkauftem Produkt fließt ein Beitrag in Schultage für Kinder in Cusco. Ton: leise, warm, meditativ. Dieser Bär ist kein lautes Spielzeug. Er ist ein stiller Begleiter.',
    mission:
      'Pro Produkt ein Beitrag zu Schultagen für Kinder in Cusco. Handwerk mit Wirkung.',
    materialFacts: '100 % Alpakawolle; handgestrickt; temperaturregulierend; natürlich weich',
    trustFacts: 'Handgemacht in Cusco, Peru; fair produziert; hypoallergen (laut Hersteller); soziales Engagement',
    targetAudience:
      'Eltern, die ein besonderes, handgemachtes Geschenk suchen. Bewusste Käufer mit Sinn für Handwerk und soziale Wirkung.',
    cta: 'Den Alpaka Bär entdecken — bei Minilou',
    language: 'Deutsch',
    tokenMode: 'medium',
    reelType: 'auto',
  },
};
