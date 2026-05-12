'use client';

import { useState, useCallback, useRef } from 'react';
import { ProductInput, PromptPackage, TokenMode, ReelType, REEL_TYPE_LABELS, VideoReference } from '@/lib/types';
import { generatePromptPackage } from '@/lib/generatePrompts';
import { renderMarkdown } from '@/lib/renderMarkdown';
import { EXAMPLES } from '@/lib/exampleData';
import { analyzeVideoFromDescription, VideoReferenceAnalysis } from '@/lib/analyzeVideoReference';

const INITIAL_INPUT: Omit<ProductInput, 'productImages' | 'additionalImages'> = {
  productName: '',
  brandName: 'Minilou',
  productCategory: '',
  productDescription: '',
  briefing: '',
  mission: '',
  materialFacts: '',
  trustFacts: '',
  targetAudience: '',
  cta: '',
  language: 'Deutsch',
  tokenMode: 'medium',
  reelType: 'auto',
};

type Tab = 'overview' | 'scenes' | 'prompts' | 'captions' | 'json' | 'markdown';

interface VideoRefEntry {
  file: File;
  description: string;
  analysis: VideoReferenceAnalysis | null;
}

type GenerateMode = 'ai' | 'local';

export default function Home() {
  const [input, setInput] = useState(INITIAL_INPUT);
  const [productImages, setProductImages] = useState<File[]>([]);
  const [additionalImages, setAdditionalImages] = useState<File[]>([]);
  const [result, setResult] = useState<PromptPackage | null>(null);
  const [activeTab, setActiveTab] = useState<Tab>('overview');
  const [copied, setCopied] = useState<string | null>(null);
  const [videoRefs, setVideoRefs] = useState<VideoRefEntry[]>([]);
  const [apiKey, setApiKey] = useState('');
  const [generateMode, setGenerateMode] = useState<GenerateMode>('ai');
  const [isGenerating, setIsGenerating] = useState(false);
  const [aiError, setAiError] = useState<string | null>(null);
  const [usedModel, setUsedModel] = useState<string | null>(null);
  const resultRef = useRef<HTMLDivElement>(null);

  const updateField = useCallback(
    <K extends keyof typeof INITIAL_INPUT>(field: K, value: (typeof INITIAL_INPUT)[K]) => {
      setInput((prev) => ({ ...prev, [field]: value }));
    },
    []
  );

  const loadExample = useCallback((key: string) => {
    const example = EXAMPLES[key];
    if (example) {
      setInput(example);
      setResult(null);
      setAiError(null);
      setUsedModel(null);
    }
  }, []);

  const getVideoReferences = useCallback((): VideoReference[] => {
    return videoRefs
      .filter((v) => v.analysis)
      .map((v) => ({
        filename: v.file.name,
        description: v.description,
        style_extract: v.analysis!.style_prompt_extract,
      }));
  }, [videoRefs]);

  const generateLocal = useCallback(() => {
    const videoReferences = getVideoReferences();
    const fullInput: ProductInput = { ...input, productImages, additionalImages };
    const pkg = generatePromptPackage(fullInput, videoReferences);
    setResult(pkg);
    setUsedModel('Regelbasiert (lokal)');
    setActiveTab('overview');
    setTimeout(() => resultRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' }), 100);
  }, [input, productImages, additionalImages, getVideoReferences]);

  const generateAI = useCallback(async () => {
    setIsGenerating(true);
    setAiError(null);
    setUsedModel(null);

    const videoReferences = getVideoReferences();

    try {
      const res = await fetch('/api/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          input: {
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
            tokenMode: input.tokenMode,
            reelType: input.reelType,
            hasProductImages: productImages.length > 0,
            hasAdditionalImages: additionalImages.length > 0,
            videoReferences: videoReferences.length > 0 ? videoReferences : undefined,
          },
          apiKey: apiKey || undefined,
        }),
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.error || `HTTP ${res.status}`);
      }

      setResult(data.result as PromptPackage);
      setUsedModel(data.model || 'DeepSeek');
      setActiveTab('overview');
      setTimeout(() => resultRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' }), 100);
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Unbekannter Fehler';
      setAiError(msg);
      generateLocal();
    } finally {
      setIsGenerating(false);
    }
  }, [input, productImages, additionalImages, apiKey, getVideoReferences, generateLocal]);

  const generate = useCallback(() => {
    if (generateMode === 'ai') {
      generateAI();
    } else {
      generateLocal();
    }
  }, [generateMode, generateAI, generateLocal]);

  const copyToClipboard = useCallback(async (text: string, id: string) => {
    await navigator.clipboard.writeText(text);
    setCopied(id);
    setTimeout(() => setCopied(null), 2000);
  }, []);

  const copyAllPrompts = useCallback(async () => {
    if (!result) return;
    const allText = result.scenes
      .map((s) => [
        `--- Szene ${s.scene_number} — ${s.scene_title} ---`,
        `Modell: ${s.recommended_model}`,
        `Inputtyp: ${s.input_type}`,
        `Dauer: ${s.duration_seconds} Sekunden`,
        '',
        s.prompt,
        '',
        `Caption overlay later: ${s.caption_overlay}`,
      ].join('\n'))
      .join('\n\n========================================\n\n');
    await navigator.clipboard.writeText(allText);
    setCopied('all-prompts');
    setTimeout(() => setCopied(null), 2000);
  }, [result]);

  const downloadFile = useCallback((content: string, filename: string, type: string) => {
    const blob = new Blob([content], { type });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    a.click();
    URL.revokeObjectURL(url);
  }, []);

  const addVideoRef = useCallback((files: FileList | null) => {
    if (!files) return;
    const newEntries: VideoRefEntry[] = Array.from(files).map((file) => ({
      file,
      description: '',
      analysis: null,
    }));
    setVideoRefs((prev) => [...prev, ...newEntries]);
  }, []);

  const updateVideoDescription = useCallback((index: number, description: string) => {
    setVideoRefs((prev) => prev.map((v, i) => (i === index ? { ...v, description } : v)));
  }, []);

  const analyzeVideoRef = useCallback((index: number) => {
    setVideoRefs((prev) =>
      prev.map((v, i) => {
        if (i !== index || !v.description.trim()) return v;
        const analysis = analyzeVideoFromDescription(v.file.name, v.description);
        return { ...v, analysis };
      })
    );
  }, []);

  const removeVideoRef = useCallback((index: number) => {
    setVideoRefs((prev) => prev.filter((_, i) => i !== index));
  }, []);

  return (
    <div className="min-h-screen">
      <header className="bg-white border-b border-[#E8E0D5] sticky top-0 z-10">
        <div className="max-w-7xl mx-auto px-4 py-4 flex items-center justify-between">
          <div>
            <h1 className="text-xl font-semibold text-[#2C2C2C]">Minilou Reel Prompt Architect</h1>
            <p className="text-sm text-[#8B7355]">Szene-für-Szene Prompts für Higgsfield, Seedance & Kling</p>
          </div>
          <div className="flex gap-2 flex-wrap justify-end">
            {(['hevea', 'trigonos', 'alpaka'] as const).map((key) => (
              <button
                key={key}
                onClick={() => loadExample(key)}
                className="text-xs px-3 py-1.5 rounded-full bg-[#F0EBE3] hover:bg-[#E8E0D5] text-[#8B7355] transition-colors"
              >
                {key === 'hevea' ? 'HEVEA' : key === 'trigonos' ? 'TRIGONOS' : 'Alpaka Bär'} laden
              </button>
            ))}
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Input Form */}
          <div className="space-y-6">
            <div className="bg-white rounded-xl border border-[#E8E0D5] p-6 space-y-4">
              <h2 className="text-lg font-semibold text-[#2C2C2C]">Produkt-Eingabe</h2>

              <Field label="Produktname *" value={input.productName} onChange={(v) => updateField('productName', v)} placeholder="z. B. HEVEA Naturschnuller" />
              <div className="grid grid-cols-2 gap-4">
                <Field label="Markenname" value={input.brandName} onChange={(v) => updateField('brandName', v)} />
                <Field label="Produktkategorie" value={input.productCategory} onChange={(v) => updateField('productCategory', v)} placeholder="z. B. Babyprodukte / Schnuller" />
              </div>
              <AreaField label="Produktbeschreibung" value={input.productDescription} onChange={(v) => updateField('productDescription', v)} rows={3} placeholder="Kurze Beschreibung des Produkts..." />
              <AreaField label="Ausführliches Briefing / Story *" value={input.briefing} onChange={(v) => updateField('briefing', v)} rows={5} placeholder="Die Geschichte, das Problem, die Lösung, die Emotion..." />
              <AreaField label="Mission / Wirkung" value={input.mission} onChange={(v) => updateField('mission', v)} rows={2} placeholder="Wofür steht dieses Produkt?" />
              <div className="grid grid-cols-2 gap-4">
                <AreaField label="Material-Fakten" value={input.materialFacts} onChange={(v) => updateField('materialFacts', v)} rows={2} placeholder="z. B. 100% Naturkautschuk, Massivholz..." />
                <AreaField label="Trust-Fakten" value={input.trustFacts} onChange={(v) => updateField('trustFacts', v)} rows={2} placeholder="z. B. FSC-zertifiziert, BPA-frei..." />
              </div>
              <Field label="Zielgruppe" value={input.targetAudience} onChange={(v) => updateField('targetAudience', v)} placeholder="z. B. Bewusste Eltern, Montessori-affin..." />
              <div className="grid grid-cols-2 gap-4">
                <Field label="CTA" value={input.cta} onChange={(v) => updateField('cta', v)} placeholder="z. B. Jetzt entdecken" />
                <Field label="Sprache" value={input.language} onChange={(v) => updateField('language', v)} />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <SelectField
                  label="Token-Modus"
                  value={input.tokenMode}
                  onChange={(v) => updateField('tokenMode', v as TokenMode)}
                  options={[
                    { value: 'low', label: 'Low (4 Szenen)' },
                    { value: 'medium', label: 'Medium (5–6 Szenen)' },
                    { value: 'high', label: 'High (6–8 Szenen)' },
                  ]}
                />
                <SelectField
                  label="Reel-Typ"
                  value={input.reelType}
                  onChange={(v) => updateField('reelType', v as ReelType)}
                  options={Object.entries(REEL_TYPE_LABELS).map(([value, label]) => ({ value, label }))}
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <FileField label="Produktbilder" onChange={setProductImages} accept="image/*" />
                <FileField label="Zusatzbilder" onChange={setAdditionalImages} accept="image/*" />
              </div>
            </div>

            {/* Video Reference Section */}
            <div className="bg-white rounded-xl border border-[#E8E0D5] p-6 space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="text-lg font-semibold text-[#2C2C2C]">Video-Referenzen</h2>
                  <p className="text-xs text-[#8B7355] mt-0.5">Lade ein Referenz-Video hoch und beschreibe es — die App extrahiert daraus einen Style-Prompt.</p>
                </div>
              </div>

              <div>
                <input
                  type="file"
                  multiple
                  accept="video/*"
                  onChange={(e) => addVideoRef(e.target.files)}
                  className="w-full text-xs file:mr-2 file:py-1.5 file:px-3 file:rounded-full file:border-0 file:text-xs file:bg-[#F0EBE3] file:text-[#8B7355] hover:file:bg-[#E8E0D5] file:cursor-pointer"
                />
              </div>

              {videoRefs.map((entry, i) => (
                <div key={i} className="border border-[#E8E0D5] rounded-lg p-4 space-y-3">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <span className="text-xs px-2 py-0.5 rounded bg-[#F0EBE3] text-[#8B7355]">Video</span>
                      <span className="text-sm font-medium text-[#2C2C2C]">{entry.file.name}</span>
                      <span className="text-xs text-[#aaa]">({(entry.file.size / 1024 / 1024).toFixed(1)} MB)</span>
                    </div>
                    <button onClick={() => removeVideoRef(i)} className="text-xs text-red-400 hover:text-red-600">Entfernen</button>
                  </div>

                  <AreaField
                    label="Beschreibe das Video szenenweise"
                    value={entry.description}
                    onChange={(v) => updateVideoDescription(i, v)}
                    rows={4}
                    placeholder={`Beschreibe jede Szene des Videos:\n\nSzene 1: Hände halten einen Holzklotz, weiches Fensterlicht, creme Hintergrund...\nSzene 2: Close-up Holzmaserung, langsamer Zoom-in...\nSzene 3: Kind spielt auf dem Boden, Draufsicht, natürliches Licht...`}
                  />

                  <div className="flex gap-2">
                    <button
                      onClick={() => analyzeVideoRef(i)}
                      disabled={!entry.description.trim()}
                      className="px-4 py-1.5 rounded-lg text-xs bg-[#8B7355] text-white hover:bg-[#7A6348] disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
                    >
                      Style analysieren
                    </button>
                  </div>

                  {entry.analysis && (
                    <div className="mt-3 space-y-3">
                      <div className="grid grid-cols-3 gap-2 text-xs">
                        <div className="bg-[#FAF8F5] p-2 rounded">
                          <span className="text-[#8B7355]">Style:</span> {entry.analysis.overall_style}
                        </div>
                        <div className="bg-[#FAF8F5] p-2 rounded">
                          <span className="text-[#8B7355]">Mood:</span> {entry.analysis.overall_mood}
                        </div>
                        <div className="bg-[#FAF8F5] p-2 rounded">
                          <span className="text-[#8B7355]">Pacing:</span> {entry.analysis.overall_pacing}
                        </div>
                      </div>

                      <div>
                        <div className="flex items-center justify-between mb-1">
                          <span className="text-xs font-medium text-[#555]">Extrahierter Style-Prompt</span>
                          <CopyBtn onClick={() => copyToClipboard(entry.analysis!.style_prompt_extract, `video-style-${i}`)} copied={copied === `video-style-${i}`} label="Kopieren" />
                        </div>
                        <pre className="prompt-block text-xs">{entry.analysis.style_prompt_extract}</pre>
                      </div>

                      {entry.analysis.scenes.length > 0 && (
                        <div>
                          <span className="text-xs font-medium text-[#555] block mb-2">Szenen-Prompts aus Referenz</span>
                          {entry.analysis.scenes.map((scene, si) => (
                            <div key={si} className="mb-2">
                              <div className="flex items-center justify-between mb-1">
                                <span className="text-xs text-[#8B7355]">Szene {si + 1} — {scene.subject}</span>
                                <CopyBtn onClick={() => copyToClipboard(scene.suggested_prompt, `video-scene-${i}-${si}`)} copied={copied === `video-scene-${i}-${si}`} label="Kopieren" />
                              </div>
                              <pre className="prompt-block text-xs">{scene.suggested_prompt}</pre>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  )}
                </div>
              ))}
            </div>

            {/* AI Settings */}
            <div className="bg-white rounded-xl border border-[#E8E0D5] p-6 space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="text-lg font-semibold text-[#2C2C2C]">Generierung</h2>
                <div className="flex rounded-lg border border-[#E8E0D5] overflow-hidden text-xs">
                  <button
                    onClick={() => setGenerateMode('ai')}
                    className={`px-3 py-1.5 transition-colors ${generateMode === 'ai' ? 'bg-[#8B7355] text-white' : 'bg-white text-[#8B7355] hover:bg-[#FAF8F5]'}`}
                  >
                    DeepSeek AI
                  </button>
                  <button
                    onClick={() => setGenerateMode('local')}
                    className={`px-3 py-1.5 transition-colors ${generateMode === 'local' ? 'bg-[#8B7355] text-white' : 'bg-white text-[#8B7355] hover:bg-[#FAF8F5]'}`}
                  >
                    Lokal (regelbasiert)
                  </button>
                </div>
              </div>

              {generateMode === 'ai' && (
                <div className="space-y-3">
                  <div>
                    <label className="block text-xs font-medium text-[#888] mb-1 uppercase tracking-wide">DeepSeek API-Key</label>
                    <input
                      type="password"
                      value={apiKey}
                      onChange={(e) => setApiKey(e.target.value)}
                      placeholder="sk-... (oder als DEEPSEEK_API_KEY in Vercel hinterlegt)"
                      className="w-full px-3 py-2 rounded-lg border border-[#E8E0D5] bg-[#FDFCFA] text-sm focus:outline-none focus:border-[#C4A882] focus:ring-1 focus:ring-[#C4A882] transition-colors font-mono"
                    />
                    <p className="text-xs text-[#aaa] mt-1">Key wird nur für diese Session verwendet und nicht gespeichert. Alternativ als Env-Variable auf Vercel setzen.</p>
                  </div>
                  {aiError && (
                    <div className="text-xs text-amber-700 bg-amber-50 p-3 rounded-lg">
                      <strong>AI-Fallback:</strong> {aiError} — Regelbasierte Generierung wurde als Fallback verwendet.
                    </div>
                  )}
                </div>
              )}

              {generateMode === 'local' && (
                <p className="text-xs text-[#888]">Regelbasierte Generierung ohne KI — funktioniert offline, Ergebnisse sind solide aber weniger kreativ.</p>
              )}
            </div>

            <button
              onClick={generate}
              disabled={!input.productName || !input.briefing || isGenerating}
              className="w-full py-3.5 px-6 rounded-xl bg-[#8B7355] text-white font-semibold hover:bg-[#7A6348] disabled:opacity-40 disabled:cursor-not-allowed transition-colors text-lg shadow-sm"
            >
              {isGenerating ? (
                <span className="flex items-center justify-center gap-2">
                  <span className="inline-block w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                  DeepSeek generiert...
                </span>
              ) : generateMode === 'ai' ? (
                'Mit DeepSeek AI generieren'
              ) : (
                'Lokal generieren (regelbasiert)'
              )}
            </button>
          </div>

          {/* Results */}
          <div ref={resultRef}>
            {result ? (
              <div className="bg-white rounded-xl border border-[#E8E0D5] overflow-hidden lg:sticky lg:top-20">
                {/* Tabs */}
                <div className="flex border-b border-[#E8E0D5] overflow-x-auto">
                  {([
                    ['overview', 'Übersicht'],
                    ['scenes', 'Szenen'],
                    ['prompts', 'Prompts'],
                    ['captions', 'Captions'],
                    ['json', 'JSON'],
                    ['markdown', 'Markdown'],
                  ] as [Tab, string][]).map(([tab, label]) => (
                    <button
                      key={tab}
                      onClick={() => setActiveTab(tab)}
                      className={`px-4 py-3 text-sm whitespace-nowrap transition-colors ${activeTab === tab ? 'tab-active' : 'tab-inactive'}`}
                    >
                      {label}
                    </button>
                  ))}
                </div>

                {/* Action bar */}
                <div className="flex items-center justify-between px-4 py-2 bg-[#FAF8F5] border-b border-[#E8E0D5]">
                  <div className="flex items-center gap-2">
                    <span className="text-xs text-[#8B7355]">{result.scene_count} Szenen — {result.recommended_reel_type}</span>
                    {usedModel && (
                      <span className={`text-xs px-2 py-0.5 rounded-full ${usedModel.includes('deepseek') || usedModel.includes('DeepSeek') ? 'bg-blue-50 text-blue-700' : 'bg-[#F0EBE3] text-[#8B7355]'}`}>
                        {usedModel}
                      </span>
                    )}
                  </div>
                  <div className="flex gap-2">
                    <CopyBtn onClick={copyAllPrompts} copied={copied === 'all-prompts'} label="Alle Prompts kopieren" />
                    <DownloadBtn onClick={() => downloadFile(renderMarkdown(result), `${result.product_name.replace(/\s+/g, '-')}-prompts.md`, 'text/markdown')} label="↓ MD" />
                    <DownloadBtn onClick={() => downloadFile(JSON.stringify(result, null, 2), `${result.product_name.replace(/\s+/g, '-')}-prompts.json`, 'application/json')} label="↓ JSON" />
                  </div>
                </div>

                <div className="p-6 max-h-[75vh] overflow-y-auto">
                  {activeTab === 'overview' && <OverviewTab pkg={result} onCopy={copyToClipboard} copied={copied} />}
                  {activeTab === 'scenes' && <ScenesTab pkg={result} />}
                  {activeTab === 'prompts' && <PromptsTab pkg={result} onCopy={copyToClipboard} copied={copied} />}
                  {activeTab === 'captions' && <CaptionsTab pkg={result} onCopy={copyToClipboard} copied={copied} />}
                  {activeTab === 'json' && (
                    <div>
                      <div className="flex justify-end mb-3 gap-2">
                        <CopyBtn onClick={() => copyToClipboard(JSON.stringify(result, null, 2), 'json')} copied={copied === 'json'} label="JSON kopieren" />
                      </div>
                      <pre className="prompt-block text-xs overflow-x-auto max-h-[60vh]">{JSON.stringify(result, null, 2)}</pre>
                    </div>
                  )}
                  {activeTab === 'markdown' && (
                    <div>
                      <div className="flex justify-end mb-3 gap-2">
                        <CopyBtn onClick={() => copyToClipboard(renderMarkdown(result), 'md')} copied={copied === 'md'} label="Markdown kopieren" />
                      </div>
                      <pre className="prompt-block text-xs overflow-x-auto max-h-[60vh]">{renderMarkdown(result)}</pre>
                    </div>
                  )}
                </div>
              </div>
            ) : (
              <div className="bg-white rounded-xl border border-[#E8E0D5] p-12 text-center lg:sticky lg:top-20">
                <div className="text-5xl mb-4 opacity-60">🎬</div>
                <h3 className="text-lg font-semibold text-[#2C2C2C] mb-2">Bereit zum Generieren</h3>
                <p className="text-sm text-[#8B7355] max-w-sm mx-auto">
                  Fülle die Eingaben links aus und klicke auf &quot;Prompt-Paket generieren&quot;.
                </p>
                <div className="flex gap-2 justify-center mt-6">
                  {(['hevea', 'trigonos', 'alpaka'] as const).map((key) => (
                    <button
                      key={key}
                      onClick={() => loadExample(key)}
                      className="text-xs px-3 py-1.5 rounded-full bg-[#F0EBE3] hover:bg-[#E8E0D5] text-[#8B7355] transition-colors"
                    >
                      {key === 'hevea' ? 'HEVEA' : key === 'trigonos' ? 'TRIGONOS' : 'Alpaka Bär'}
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      </main>
    </div>
  );
}

/* ---------- Tab components ---------- */

function OverviewTab({ pkg, onCopy, copied }: { pkg: PromptPackage; onCopy: (text: string, id: string) => void; copied: string | null }) {
  return (
    <div className="space-y-6">
      <div>
        <h3 className="text-lg font-semibold mb-1">{pkg.brand_name} — {pkg.product_name}</h3>
        <p className="text-sm text-[#8B7355]">{pkg.product_category}</p>
      </div>

      <div className="grid grid-cols-2 gap-3 text-sm">
        <InfoCard label="Reel-Typ" value={pkg.recommended_reel_type} />
        <InfoCard label="Szenen" value={`${pkg.scene_count} × 4s = ${pkg.scene_count * 4}s`} />
        <InfoCard label="Emotion" value={pkg.internal_briefing.emotion} />
        <InfoCard label="Claim-Risiko" value={pkg.internal_briefing.claim_risk_level} color={pkg.internal_briefing.claim_risk_level === 'low' ? 'green' : pkg.internal_briefing.claim_risk_level === 'medium' ? 'amber' : 'red'} />
      </div>

      <div>
        <h4 className="font-semibold text-sm mb-1">USP</h4>
        <p className="text-sm text-[#555]">{pkg.internal_briefing.usp_oneliner}</p>
      </div>

      {pkg.internal_briefing.problem && (
        <div className="grid grid-cols-2 gap-4">
          <div>
            <h4 className="font-semibold text-sm mb-1">Problem</h4>
            <p className="text-sm text-[#555]">{pkg.internal_briefing.problem}</p>
          </div>
          <div>
            <h4 className="font-semibold text-sm mb-1">Lösung</h4>
            <p className="text-sm text-[#555]">{pkg.internal_briefing.solution}</p>
          </div>
        </div>
      )}

      <div>
        <h4 className="font-semibold text-sm mb-1">Mission</h4>
        <p className="text-sm text-[#555]">{pkg.internal_briefing.mission}</p>
      </div>

      {pkg.internal_briefing.material_facts.length > 0 && (
        <div>
          <h4 className="font-semibold text-sm mb-1">Material-Fakten</h4>
          <div className="flex flex-wrap gap-1.5">
            {pkg.internal_briefing.material_facts.map((f, i) => (
              <span key={i} className="text-xs px-2 py-1 rounded-full bg-[#F0EBE3] text-[#8B7355]">{f}</span>
            ))}
          </div>
        </div>
      )}

      {pkg.internal_briefing.trust_facts.length > 0 && (
        <div>
          <h4 className="font-semibold text-sm mb-1">Trust-Fakten</h4>
          <div className="flex flex-wrap gap-1.5">
            {pkg.internal_briefing.trust_facts.map((f, i) => (
              <span key={i} className="text-xs px-2 py-1 rounded-full bg-green-50 text-green-700">{f}</span>
            ))}
          </div>
        </div>
      )}

      <div>
        <h4 className="font-semibold text-sm mb-2">Hook-Varianten</h4>
        <ul className="space-y-1.5">
          {pkg.hook_variants.map((h, i) => (
            <li key={i} className="text-sm text-[#555] bg-[#FAF8F5] p-2.5 rounded-lg flex items-center justify-between">
              <span>{i + 1}. {h}</span>
              <CopyBtn onClick={() => onCopy(h, `hook-${i}`)} copied={copied === `hook-${i}`} label="Kopieren" />
            </li>
          ))}
        </ul>
      </div>

      <div>
        <h4 className="font-semibold text-sm mb-2">Token-Spar-Hinweise</h4>
        <ul className="space-y-1">
          {pkg.token_saver_notes.map((n, i) => (
            <li key={i} className="text-xs text-[#888] bg-[#FAF8F5] p-2 rounded">{n}</li>
          ))}
        </ul>
      </div>

      <div>
        <div className="flex items-center justify-between mb-2">
          <h4 className="font-semibold text-sm">Global Style Prompt</h4>
          <CopyBtn onClick={() => onCopy(pkg.global_style_prompt, 'global-style')} copied={copied === 'global-style'} label="Kopieren" />
        </div>
        <pre className="prompt-block text-xs">{pkg.global_style_prompt}</pre>
      </div>

      {pkg.video_references && pkg.video_references.length > 0 && (
        <div>
          <h4 className="font-semibold text-sm mb-2">Video-Referenz Style</h4>
          {pkg.video_references.map((vr, i) => (
            <div key={i} className="mb-2">
              <div className="flex items-center justify-between mb-1">
                <span className="text-xs text-[#8B7355]">{vr.filename}</span>
                <CopyBtn onClick={() => onCopy(vr.style_extract, `vr-style-${i}`)} copied={copied === `vr-style-${i}`} label="Kopieren" />
              </div>
              <pre className="prompt-block text-xs">{vr.style_extract}</pre>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

function ScenesTab({ pkg }: { pkg: PromptPackage }) {
  return (
    <div className="overflow-x-auto">
      <table className="w-full text-sm">
        <thead>
          <tr className="border-b border-[#E8E0D5] text-left text-xs text-[#8B7355]">
            <th className="py-2 pr-3">#</th>
            <th className="py-2 pr-3">Titel</th>
            <th className="py-2 pr-3">Zweck</th>
            <th className="py-2 pr-3">Modell</th>
            <th className="py-2 pr-3">Input</th>
            <th className="py-2">Dauer</th>
          </tr>
        </thead>
        <tbody>
          {pkg.scenes.map((s) => (
            <tr key={s.scene_number} className="border-b border-[#F0EBE3]">
              <td className="py-3 pr-3 font-semibold text-[#8B7355]">{s.scene_number}</td>
              <td className="py-3 pr-3 font-medium">{s.scene_title}</td>
              <td className="py-3 pr-3 text-xs text-[#888] max-w-[200px]">{s.purpose}</td>
              <td className="py-3 pr-3">
                <ModelBadge model={s.recommended_model} />
              </td>
              <td className="py-3 pr-3">
                <InputBadge type={s.input_type} />
              </td>
              <td className="py-3 text-[#8B7355]">{s.duration_seconds}s</td>
            </tr>
          ))}
        </tbody>
      </table>
      <div className="mt-3 text-xs text-[#aaa] text-right">
        Gesamtlänge: {pkg.scenes.reduce((sum, s) => sum + s.duration_seconds, 0)} Sekunden
      </div>
    </div>
  );
}

function PromptsTab({ pkg, onCopy, copied }: { pkg: PromptPackage; onCopy: (text: string, id: string) => void; copied: string | null }) {
  return (
    <div className="space-y-5">
      {pkg.scenes.map((s) => (
        <div key={s.scene_number} className="border border-[#E8E0D5] rounded-lg overflow-hidden">
          <div className="bg-[#FAF8F5] px-4 py-3 flex items-start justify-between gap-4">
            <div>
              <div className="font-semibold text-sm">Szene {s.scene_number} — {s.scene_title}</div>
              <div className="flex items-center gap-2 mt-1.5 flex-wrap">
                <ModelBadge model={s.recommended_model} />
                <InputBadge type={s.input_type} />
                <span className="text-xs text-[#aaa]">{s.duration_seconds}s</span>
                {s.use_product_image && <span className="text-xs px-1.5 py-0.5 rounded bg-emerald-50 text-emerald-600">Produktbild</span>}
              </div>
            </div>
            <CopyBtn onClick={() => onCopy(s.prompt, `scene-${s.scene_number}`)} copied={copied === `scene-${s.scene_number}`} label="Prompt kopieren" />
          </div>
          <div className="p-4">
            <pre className="prompt-block text-xs">{s.prompt}</pre>
            <div className="mt-3 flex items-center justify-between">
              <div className="text-xs text-[#8B7355]">
                <strong>Caption:</strong> {s.caption_overlay}
              </div>
              <CopyBtn onClick={() => onCopy(s.caption_overlay, `caption-${s.scene_number}`)} copied={copied === `caption-${s.scene_number}`} label="Caption kopieren" />
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}

function CaptionsTab({ pkg, onCopy, copied }: { pkg: PromptPackage; onCopy: (text: string, id: string) => void; copied: string | null }) {
  const allCaptions = pkg.caption_overlay_table.map((c) => `${c.time_range} — ${c.caption}`).join('\n');
  return (
    <div>
      <div className="flex justify-end mb-3">
        <CopyBtn onClick={() => onCopy(allCaptions, 'all-captions')} copied={copied === 'all-captions'} label="Alle Captions kopieren" />
      </div>
      <table className="w-full text-sm">
        <thead>
          <tr className="border-b border-[#E8E0D5] text-left text-xs text-[#8B7355]">
            <th className="py-2 pr-3">Szene</th>
            <th className="py-2 pr-3">Zeitraum</th>
            <th className="py-2">Caption</th>
          </tr>
        </thead>
        <tbody>
          {pkg.caption_overlay_table.map((c) => (
            <tr key={c.scene_number} className="border-b border-[#F0EBE3]">
              <td className="py-3 pr-3 font-semibold text-[#8B7355]">{c.scene_number}</td>
              <td className="py-3 pr-3 text-[#8B7355] font-mono text-xs">{c.time_range}</td>
              <td className="py-3">{c.caption}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

/* ---------- Reusable UI ---------- */

function Field({ label, value, onChange, placeholder }: { label: string; value: string; onChange: (v: string) => void; placeholder?: string }) {
  return (
    <div>
      <label className="block text-xs font-medium text-[#888] mb-1 uppercase tracking-wide">{label}</label>
      <input
        type="text"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        className="w-full px-3 py-2 rounded-lg border border-[#E8E0D5] bg-[#FDFCFA] text-sm focus:outline-none focus:border-[#C4A882] focus:ring-1 focus:ring-[#C4A882] transition-colors"
      />
    </div>
  );
}

function AreaField({ label, value, onChange, rows, placeholder }: { label: string; value: string; onChange: (v: string) => void; rows: number; placeholder?: string }) {
  return (
    <div>
      <label className="block text-xs font-medium text-[#888] mb-1 uppercase tracking-wide">{label}</label>
      <textarea
        value={value}
        onChange={(e) => onChange(e.target.value)}
        rows={rows}
        placeholder={placeholder}
        className="w-full px-3 py-2 rounded-lg border border-[#E8E0D5] bg-[#FDFCFA] text-sm focus:outline-none focus:border-[#C4A882] focus:ring-1 focus:ring-[#C4A882] transition-colors resize-y"
      />
    </div>
  );
}

function SelectField({ label, value, onChange, options }: { label: string; value: string; onChange: (v: string) => void; options: { value: string; label: string }[] }) {
  return (
    <div>
      <label className="block text-xs font-medium text-[#888] mb-1 uppercase tracking-wide">{label}</label>
      <select
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="w-full px-3 py-2 rounded-lg border border-[#E8E0D5] bg-[#FDFCFA] text-sm focus:outline-none focus:border-[#C4A882] focus:ring-1 focus:ring-[#C4A882] transition-colors"
      >
        {options.map((o) => (
          <option key={o.value} value={o.value}>{o.label}</option>
        ))}
      </select>
    </div>
  );
}

function FileField({ label, onChange, accept }: { label: string; onChange: (files: File[]) => void; accept: string }) {
  return (
    <div>
      <label className="block text-xs font-medium text-[#888] mb-1 uppercase tracking-wide">{label}</label>
      <input
        type="file"
        multiple
        accept={accept}
        onChange={(e) => onChange(Array.from(e.target.files || []))}
        className="w-full text-xs file:mr-2 file:py-1.5 file:px-3 file:rounded-full file:border-0 file:text-xs file:bg-[#F0EBE3] file:text-[#8B7355] hover:file:bg-[#E8E0D5] file:cursor-pointer"
      />
    </div>
  );
}

function InfoCard({ label, value, color }: { label: string; value: string; color?: string }) {
  const colorClass = color === 'green' ? 'text-green-700 bg-green-50' : color === 'amber' ? 'text-amber-700 bg-amber-50' : color === 'red' ? 'text-red-700 bg-red-50' : 'text-[#2C2C2C] bg-[#FAF8F5]';
  return (
    <div className={`p-3 rounded-lg ${colorClass}`}>
      <div className="text-xs opacity-60 mb-0.5">{label}</div>
      <div className="font-semibold text-sm">{value}</div>
    </div>
  );
}

function ModelBadge({ model }: { model: string }) {
  const cls =
    model === 'Higgsfield' ? 'bg-blue-50 text-blue-700' :
    model === 'Kling' ? 'bg-purple-50 text-purple-700' :
    model.includes('Image') ? 'bg-green-50 text-green-700' :
    'bg-amber-50 text-amber-700';
  return <span className={`inline-block px-2 py-0.5 rounded text-xs font-medium ${cls}`}>{model}</span>;
}

function InputBadge({ type }: { type: string }) {
  const cls =
    type === 'image-to-video' ? 'bg-emerald-50 text-emerald-700' :
    type === 'text-to-video' ? 'bg-orange-50 text-orange-700' :
    'bg-indigo-50 text-indigo-700';
  return <span className={`inline-block px-2 py-0.5 rounded text-xs ${cls}`}>{type}</span>;
}

function CopyBtn({ onClick, copied, label }: { onClick: () => void; copied: boolean; label: string }) {
  return (
    <button
      onClick={onClick}
      className={`px-3 py-1.5 rounded-lg text-xs transition-all whitespace-nowrap ${
        copied
          ? 'bg-green-50 text-green-700'
          : 'bg-[#F0EBE3] hover:bg-[#E8E0D5] text-[#8B7355]'
      }`}
    >
      {copied ? '✓ Kopiert' : label}
    </button>
  );
}

function DownloadBtn({ onClick, label }: { onClick: () => void; label: string }) {
  return (
    <button
      onClick={onClick}
      className="px-3 py-1.5 rounded-lg text-xs bg-[#8B7355] hover:bg-[#7A6348] text-white transition-colors whitespace-nowrap"
    >
      {label}
    </button>
  );
}
