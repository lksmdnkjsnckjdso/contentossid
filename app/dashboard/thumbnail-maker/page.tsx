"use client";

import { useState, useRef, useEffect } from "react";
import Link from "next/link";
import { useAuth } from "@clerk/nextjs";
import { PLATFORMS } from "@/lib/constants";
import { generateThumbnails, saveThumbnailBrief, researchNicheThumbnails } from "@/lib/actions-thumbnail";
import type { NicheThumbnailReport } from "@/lib/actions-thumbnail";
import { getContentDefaults } from "@/lib/actions";
import { PipelineNav } from "@/components/pipeline-nav";
import { useAuthGate } from "@/lib/use-auth-gate";
import { SignInModal } from "@/components/auth/sign-in-modal";

type Step = "input" | "research" | "concepts";

interface ThumbnailConcept {
  concept_name: string;
  headline_text: string;
  visual_description: string;
  color_palette: string[];
  facial_expression_hint: string;
  background_suggestion: string;
  props: string[];
}

function getExpressionEmoji(hint: string): string {
  const lower = hint.toLowerCase();
  if (lower.includes("surprised") || lower.includes("shock") || lower.includes("amazed") || lower.includes("wow")) return "\uD83D\uDE2E";
  if (lower.includes("excited") || lower.includes("happy") || lower.includes("joy") || lower.includes("smile")) return "\uD83D\uDE04";
  if (lower.includes("curious") || lower.includes("intrigued") || lower.includes("wonder")) return "\uD83E\uDD14";
  if (lower.includes("serious") || lower.includes("intense") || lower.includes("focused") || lower.includes("determined")) return "\uD83D\uDE24";
  if (lower.includes("skeptical") || lower.includes("doubt") || lower.includes("suspicious") || lower.includes("side-eye")) return "\uD83D\uDE0F";
  if (lower.includes("sad") || lower.includes("disappointed") || lower.includes("upset")) return "\uD83D\uDE22";
  if (lower.includes("laugh") || lower.includes("funny") || lower.includes("humor")) return "\uD83D\uDE02";
  if (lower.includes("angry") || lower.includes("frustrated") || lower.includes("mad")) return "\uD83D\uDE20";
  if (lower.includes("confused") || lower.includes("confusion") || lower.includes("puzzled")) return "\uD83D\uDE15";
  if (lower.includes("fear") || lower.includes("scared") || lower.includes("terrified")) return "\uD83D\uDE28";
  return "\uD83C\uDFAF";
}

function ThumbnailPreview({ concept, size }: { concept: ThumbnailConcept; size: "sm" | "lg" }) {
  const gradient = concept.color_palette.length >= 2
    ? `linear-gradient(135deg, ${concept.color_palette[0]}, ${concept.color_palette[1]})`
    : concept.color_palette[0] || "#1a1a2e";

  const borderColor = concept.color_palette[0] || "#6366f1";
  const emoji = getExpressionEmoji(concept.facial_expression_hint);

  if (size === "sm") {
    return (
      <div
        className="relative overflow-hidden rounded-md flex-shrink-0"
        style={{
          width: 120,
          height: 67,
          background: gradient,
          border: `1px solid ${borderColor}`,
          boxShadow: `0 0 8px ${borderColor}40`,
        }}
      >
        <div className="absolute inset-0 bg-black/20" />
        <div className="relative p-1.5 flex flex-col h-full">
          <span className="text-[6px] font-bold text-white leading-tight line-clamp-2 drop-shadow-lg">
            {concept.headline_text}
          </span>
          <div className="flex-1" />
          <div className="flex justify-end">
            <span className="text-[8px]">{emoji}</span>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div
      className="relative overflow-hidden rounded-lg w-full"
      style={{
        aspectRatio: "16/9",
        background: gradient,
        border: `2px solid ${borderColor}`,
        boxShadow: `0 0 24px ${borderColor}50`,
      }}
    >
      <div className="absolute inset-0 bg-black/10" />
      <div className="absolute inset-0 bg-gradient-to-t from-black/40 via-transparent to-transparent" />
      <div className="relative p-4 md:p-6 flex flex-col h-full justify-between">
        <div className="flex items-start justify-between">
          <span className="text-[10px] md:text-[12px] font-bold text-white/80 uppercase tracking-wider">
            {concept.concept_name}
          </span>
          <span className="text-lg md:text-2xl">{emoji}</span>
        </div>
        <div className="space-y-1">
          <h3 className="text-sm md:text-lg font-extrabold text-white leading-tight drop-shadow-lg">
            {concept.headline_text}
          </h3>
          <p className="text-[9px] md:text-[11px] text-white/60">{concept.background_suggestion}</p>
        </div>
      </div>
    </div>
  );
}

function ResearchBootLoader() {
  const steps = ["DISCOVERING TOP CREATORS", "SCRAPING THUMBNAIL IMAGES", "ANALYZING COLOR PALETTES", "EXTRACTING COMPOSITION PATTERNS", "SYNTHESIZING WINNING FORMULA"];
  return (
    <div className="loader">
      {steps.map((s, i) => (
        <div key={i} className="loader-line" style={{ animationDelay: `${0.1 + i * 0.2}s` }}>
          <span className="loader-arrow"></span>
          <span className="loader-text">{s}</span>
          <span className="loader-ok">
            {i < 4 ? (
              <span className="flex gap-0.5 items-center">
                <span className="w-1 h-1 rounded-full bg-accent animate-pulse" style={{ animationDelay: "0s" }} />
                <span className="w-1 h-1 rounded-full bg-accent animate-pulse" style={{ animationDelay: "0.15s" }} />
                <span className="w-1 h-1 rounded-full bg-accent animate-pulse" style={{ animationDelay: "0.3s" }} />
              </span>
            ) : (
              <span className="text-accent/80 tracking-wider">LOADING</span>
            )}
          </span>
        </div>
      ))}
    </div>
  );
}

function ConceptBootLoader() {
  const steps = ["ANALYZING TOPIC", "GENERATING CONCEPTS", "OPTIMIZING FOR CTR"];
  return (
    <div className="loader">
      {steps.map((s, i) => (
        <div key={i} className="loader-line" style={{ animationDelay: `${0.1 + i * 0.2}s` }}>
          <span className="loader-arrow"></span>
          <span className="loader-text">{s}</span>
          <span className="loader-ok">
            {i < 2 ? (
              <span className="flex gap-0.5 items-center">
                <span className="w-1 h-1 rounded-full bg-accent animate-pulse" style={{ animationDelay: "0s" }} />
                <span className="w-1 h-1 rounded-full bg-accent animate-pulse" style={{ animationDelay: "0.15s" }} />
                <span className="w-1 h-1 rounded-full bg-accent animate-pulse" style={{ animationDelay: "0.3s" }} />
              </span>
            ) : (
              <span className="text-accent/80 tracking-wider">LOADING</span>
            )}
          </span>
        </div>
      ))}
    </div>
  );
}

function ColorSwatch({ hex, size = "sm" }: { hex: string; size?: "sm" | "lg" }) {
  return (
    <span
      className="inline-block rounded-sm border border-white/[0.1]"
      style={{
        width: size === "lg" ? 28 : 16,
        height: size === "lg" ? 28 : 16,
        background: hex,
      }}
    />
  );
}

function PatternBar({ label, percentage }: { label: string; percentage: number }) {
  return (
    <div className="flex items-center gap-2">
      <span className="font-mono text-[10px] text-tx-3 uppercase tracking-wider min-w-[100px] flex-shrink-0">{label}</span>
      <div className="flex-1 h-1.5 bg-white/[0.03] rounded-sm overflow-hidden">
        <div
          className="h-full rounded-sm transition-all duration-500"
          style={{
            width: `${Math.max(percentage, 2)}%`,
            background: "linear-gradient(90deg, #5e6ad2, #7c8af5)",
          }}
        />
      </div>
      <span className="font-mono text-[10px] text-tx-2 w-10 text-right">{percentage}%</span>
    </div>
  );
}

function PatternReport({ patterns, onGenerate, onSkip }: {
  patterns: NicheThumbnailReport;
  onGenerate: () => void;
  onSkip: () => void;
}) {
  const formula = patterns.winning_formula;
  return (
    <div className="space-y-4 reveal d1">
      <div className="flex items-center justify-between">
        <label className="field-label text-[11px] mb-0">NICHE_THUMBNAIL_PATTERNS</label>
        <span className="font-mono text-[10px] text-tx-3 tracking-wider">{patterns.thumbnail_count} thumbnails analyzed</span>
      </div>

      <p className="font-mono text-[12px] text-tx-2">
        Analyzed top-performing thumbnails in this niche. These patterns show what drives clicks.
      </p>

      <div className="card" style={{ background: "rgba(0,0,0,0.25)" }}>
        <div className="card-header">
          <span className="w-2 h-2 rounded-full bg-accent/60" />
          <span className="font-mono text-[12px] font-semibold text-tx-1 tracking-tight ml-2">Winning Formula</span>
        </div>
        <div className="card-body p-4">
          <div className="grid grid-cols-2 md:grid-cols-5 gap-3">
            <div className="text-center p-2 bg-white/[0.02] rounded-r2">
              <span className="font-mono text-[9px] text-tx-3 uppercase tracking-wider block">Composition</span>
              <span className="font-mono text-[13px] text-accent font-bold mt-1 block">{formula.composition}</span>
            </div>
            <div className="text-center p-2 bg-white/[0.02] rounded-r2">
              <span className="font-mono text-[9px] text-tx-3 uppercase tracking-wider block">Expression</span>
              <span className="font-mono text-[13px] text-accent font-bold mt-1 block">{formula.expression}</span>
            </div>
            <div className="text-center p-2 bg-white/[0.02] rounded-r2">
              <span className="font-mono text-[9px] text-tx-3 uppercase tracking-wider block">Contrast</span>
              <span className="font-mono text-[13px] text-accent font-bold mt-1 block">{formula.contrast}</span>
            </div>
            <div className="text-center p-2 bg-white/[0.02] rounded-r2">
              <span className="font-mono text-[9px] text-tx-3 uppercase tracking-wider block">Color Style</span>
              <span className="font-mono text-[13px] text-accent font-bold mt-1 block">{formula.color_style}</span>
            </div>
            <div className="text-center p-2 bg-white/[0.02] rounded-r2">
              <span className="font-mono text-[9px] text-tx-3 uppercase tracking-wider block">Text Overlay</span>
              <span className="font-mono text-[13px] text-accent font-bold mt-1 block">{formula.text_overlay ? "Yes" : "No"}</span>
            </div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="card" style={{ background: "rgba(0,0,0,0.25)" }}>
          <div className="card-header">
            <span className="w-2 h-2 rounded-full bg-accent/60" />
            <span className="font-mono text-[11px] font-semibold text-tx-1 tracking-tight ml-2">Composition</span>
          </div>
          <div className="card-body p-3 space-y-2">
            {patterns.composition_breakdown.map((c, i) => (
              <PatternBar key={i} label={c.type} percentage={c.percentage} />
            ))}
          </div>
        </div>

        <div className="card" style={{ background: "rgba(0,0,0,0.25)" }}>
          <div className="card-header">
            <span className="w-2 h-2 rounded-full bg-accent/60" />
            <span className="font-mono text-[11px] font-semibold text-tx-1 tracking-tight ml-2">Facial Expression</span>
          </div>
          <div className="card-body p-3 space-y-2">
            {patterns.expression_breakdown.map((e, i) => (
              <PatternBar key={i} label={e.type} percentage={e.percentage} />
            ))}
          </div>
        </div>
      </div>

      {patterns.dominant_colors_across_niche.length > 0 && (
        <div className="card" style={{ background: "rgba(0,0,0,0.25)" }}>
          <div className="card-header">
            <span className="w-2 h-2 rounded-full bg-accent/60" />
            <span className="font-mono text-[11px] font-semibold text-tx-1 tracking-tight ml-2">Niche Color Palette</span>
          </div>
          <div className="card-body p-3">
            <div className="flex gap-2 items-center">
              {patterns.dominant_colors_across_niche.map((c, i) => (
                <div key={i} className="flex flex-col items-center gap-1">
                  <ColorSwatch hex={c} size="lg" />
                  <span className="font-mono text-[8px] text-tx-3">{c}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {patterns.top_ctr_factors.length > 0 && (
        <div className="card" style={{ background: "rgba(0,0,0,0.25)" }}>
          <div className="card-header">
            <span className="w-2 h-2 rounded-full bg-accent/60" />
            <span className="font-mono text-[11px] font-semibold text-tx-1 tracking-tight ml-2">Top CTR Factors</span>
          </div>
          <div className="card-body p-3">
            <div className="flex flex-wrap gap-1">
              {patterns.top_ctr_factors.map((f, i) => (
                <span key={i} className="font-mono text-[10px] text-accent bg-accent/10 px-2 py-0.5 rounded-r2">
                  {f.factor} <span className="text-tx-3">x{f.frequency}</span>
                </span>
              ))}
            </div>
          </div>
        </div>
      )}

      <div className="flex items-center gap-3 pt-2 border-t border-white/[0.04]">
        <button onClick={onGenerate} className="btn btn-primary text-[11px]">
          GENERATE CONCEPTS WITH THESE INSIGHTS
        </button>
        <button onClick={onSkip} className="btn text-[11px]">
          SKIP RESEARCH
        </button>
      </div>
    </div>
  );
}

export default function ThumbnailMakerPage() {
  const [step, setStep] = useState<Step>("input");
  const [loading, setLoading] = useState(false);
  const [topic, setTopic] = useState("");
  const [audience, setAudience] = useState("");
  const [niche, setNiche] = useState("");
  const [platform, setPlatform] = useState("");
  const [concepts, setConcepts] = useState<ThumbnailConcept[]>([]);
  const [patterns, setPatterns] = useState<NicheThumbnailReport | null>(null);
  const [selectedIndex, setSelectedIndex] = useState<number | null>(null);
  const [error, setError] = useState("");
  const outputRef = useRef<HTMLDivElement>(null);
  const { isSignedIn } = useAuth();
  const { showModal, gate, closeModal, freeActionsLeft, savePreviewState, restorePreviewState } = useAuthGate("generate thumbnails");

  useEffect(() => {
    const saved = restorePreviewState<{ concepts: ThumbnailConcept[]; step: Step; selectedIndex: number | null; patterns: NicheThumbnailReport | null }>();
    if (saved) {
      setConcepts(saved.concepts ?? []);
      setStep(saved.step ?? "input");
      setSelectedIndex(saved.selectedIndex ?? null);
      setPatterns(saved.patterns ?? null);
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (!isSignedIn) return;
    getContentDefaults().then((defaults) => {
      if (!defaults) return;
      if (defaults.defaultPlatform && !platform) setPlatform(defaults.defaultPlatform);
    });
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isSignedIn]);

  useEffect(() => {
    if (topic && !niche) {
      const derived = topic.replace(/^(I Tried|How to|Best |Top |Why |The |My |I |Let's )/i, "").trim();
      const extracted = derived.split(/[,—\-–]/)[0].trim().slice(0, 40);
      setNiche(extracted || topic.slice(0, 40));
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [topic]);

  const valid = topic.trim() && audience.trim() && platform;

  async function handleResearch() {
    if (!niche.trim() || !platform) return;
    savePreviewState({ concepts, step, selectedIndex, patterns });
    gate(async () => {
      setLoading(true);
      setError("");
      try {
        const result = await researchNicheThumbnails(niche.trim(), platform);
        if (!result.ok) { setError(result.error); setLoading(false); return; }
        setPatterns(result.data);
        setStep("research");
        setTimeout(() => outputRef.current?.scrollIntoView({ behavior: "smooth", block: "start" }), 100);
      } catch (e) {
        setError(e instanceof Error ? e.message : "Research failed");
      }
      setLoading(false);
    });
  }

  async function handleGenerate(withPatterns: boolean = true) {
    if (!valid) return;
    savePreviewState({ concepts, step, selectedIndex, patterns });
    gate(async () => {
      setLoading(true);
      setError("");
      try {
        const result = await generateThumbnails(topic, platform, audience, withPatterns ? patterns : null);
        if (!result.ok) { setError(result.error); setLoading(false); return; }
        setConcepts(result.data);
        setStep("concepts");
        setTimeout(() => outputRef.current?.scrollIntoView({ behavior: "smooth", block: "start" }), 100);
      } catch (e) {
        setError(e instanceof Error ? e.message : "Generation failed");
      }
      setLoading(false);
    });
  }

  async function handleSave() {
    if (!concepts.length) return;
    savePreviewState({ concepts, step, selectedIndex, patterns });
    gate(async () => {
      try {
        const result = await saveThumbnailBrief(`Thumbnails: ${topic}`, concepts, undefined, patterns);
        if (!result.ok) { setError(result.error); return; }
      } catch (e) {
        setError(e instanceof Error ? e.message : "Save failed");
      }
    });
  }

  function handleReset() {
    setStep("input");
    setConcepts([]);
    setPatterns(null);
    setSelectedIndex(null);
    setError("");
  }

  const isInputStep = step === "input" && !loading;
  const isResearchStep = step === "research" && !loading;
  const isConceptsStep = step === "concepts" && !loading;

  return (
    <div className="max-w-3xl space-y-6 relative z-10">
      <div>
        <p className="sec-eyebrow">
          <span className="sec-eyebrow-dot" />
          Module :: Thumbnail
        </p>
        <h1 className="sec-title !text-[28px]">Thumbnail Maker</h1>
        <p className="sec-desc !text-[13px]">
          5 CTR-optimized thumbnail concepts per video
        </p>
      </div>

      <div className="card">

        <div className="card-header">
          <span className="font-mono text-[10px] tracking-[0.24em] uppercase text-tx-3">MODULE</span>
          <span className="font-mono text-[9px] text-tx-3">|</span>
          <span className="font-mono text-[10px] tracking-[0.24em] uppercase text-accent/70">THUMBNAIL MAKER</span>
          <div className="flex-1" />
          <span className="font-mono text-[10px] tracking-[0.1em] text-tx-3">{"\u2022\u2022\u2022\u2022\u2022\u2022\u2022\u2022"}</span>
        </div>

        <div className="card-body p-6 space-y-6">
          {loading && step === "research" && <ResearchBootLoader />}
          {loading && step === "concepts" && <ConceptBootLoader />}

          {error && (
            <div className="font-mono text-[14px] text-err bg-err/10 border border-err/20 rounded-r3 p-3">
              <span className="text-err">[ERROR]</span> {error}
              <button onClick={() => setError("")} className="ml-2 text-err/60 hover:text-err underline">dismiss</button>
            </div>
          )}

          {isInputStep && (
            <>
              <div className="reveal d1">
                <label className="field-label text-[11px] mb-2">VIDEO_TOPIC</label>
                <input
                  value={topic}
                  onChange={(e) => setTopic(e.target.value)}
                  placeholder="e.g. I Tried 100 AI Tools \u2014 Here Are The Best"
                  className="input"
                  autoFocus
                />
              </div>

              <div className="reveal d2">
                <label className="field-label text-[11px] mb-2">TARGET_AUDIENCE</label>
                <input
                  value={audience}
                  onChange={(e) => setAudience(e.target.value)}
                  placeholder="e.g. Tech enthusiasts, early adopters"
                  className="input"
                />
              </div>

              <div className="reveal d3">
                <label className="field-label text-[11px] mb-2">PLATFORM</label>
                <div className="space-y-1">
                  {PLATFORMS.map((p, i) => (
                    <button
                      key={p}
                      onClick={() => setPlatform(p === platform ? "" : p)}
                      className={`option ${p === platform ? "active" : ""}`}
                      style={{ animationDelay: `${0.3 + i * 0.08}s` }}
                    >
                      <span className="option-arrow">
                        {p === platform ? "\u25B6" : ">>"}
                      </span>
                      <span className="option-label">{p}</span>
                      <span className={`diag-badge ${p === platform ? "diag-ok" : "diag-idle"}`}>
                        {p === platform ? "[SELECTED]" : "[IDLE]"}
                      </span>
                    </button>
                  ))}
                </div>
              </div>

              <div className="reveal d4">
                <label className="field-label text-[11px] mb-2">NICHE_OVERRIDE <span className="text-tx-3 text-[9px]">(auto-detected, edit if needed)</span></label>
                <input
                  value={niche}
                  onChange={(e) => setNiche(e.target.value)}
                  placeholder="e.g. AI tools, tech reviews"
                  className="input"
                />
              </div>

              <div className="reveal d5 flex items-center gap-3 pt-2 border-t border-white/[0.04]">
                <button
                  onClick={handleResearch}
                  disabled={!valid || !niche.trim()}
                  className="btn btn-primary disabled:opacity-30 disabled:cursor-not-allowed"
                >
                  RESEARCH NICHE THUMBNAILS
                </button>
                <button
                  onClick={() => handleGenerate(false)}
                  disabled={!valid}
                  className="btn disabled:opacity-30"
                >
                  SKIP RESEARCH
                </button>
                {!valid && (
                  <span className="font-mono text-[11px] text-tx-3 tracking-wider">AWAITING INPUT</span>
                )}
              </div>
            </>
          )}

          {isResearchStep && patterns && (
            <div ref={outputRef} className="space-y-4">
              <PatternReport
                patterns={patterns}
                onGenerate={() => handleGenerate(true)}
                onSkip={() => handleGenerate(false)}
              />
              <PipelineNav sourceModule="thumbnail-maker" sourceData={{ niche, topic }} />
              <div className="flex items-center gap-3 pt-2 border-t border-white/[0.04]">
                <button onClick={handleReset} className="btn text-[12px]">
                  NEW BATCH
                </button>
              </div>
            </div>
          )}

          {isConceptsStep && (
            <div ref={outputRef} className="space-y-4">
              <div className="flex items-center justify-between reveal d1">
                <label className="field-label text-[11px] mb-0">THUMBNAIL_CONCEPTS</label>
                <div className="flex items-center gap-2">
                  <button onClick={handleSave} className="btn text-[12px]">
                    {"[SAVE]"}
                  </button>
                  <button onClick={() => handleGenerate(!!patterns)} className="btn text-[12px]">
                    {"[REGEN]"}
                  </button>
                </div>
              </div>

              <p className="font-mono text-[13px] text-tx-2 reveal d2">
                &gt; {concepts.length} concepts generated. Click to expand details.
              </p>

              <div className="space-y-2">
                {concepts.map((concept, i) => (
                  <div key={i}>
                    <button
                      onClick={() => setSelectedIndex(selectedIndex === i ? null : i)}
                      className={`w-full text-left option ${selectedIndex === i ? "active" : ""}`}
                    >
                      <span className="option-arrow">
                        {selectedIndex === i ? "\u25BC" : "\u25B6"}
                      </span>
                      <span className="option-label flex flex-col gap-1 min-w-0">
                        <span className="text-[13px] text-tx-1 font-semibold">{concept.concept_name}</span>
                        <span className="text-[12px] text-accent font-bold tracking-tight">&ldquo;{concept.headline_text}&rdquo;</span>
                      </span>
                      <span className="flex items-center gap-2 ml-auto">
                        <ThumbnailPreview concept={concept} size="sm" />
                        <span className={`diag-badge ${selectedIndex === i ? "diag-ok" : "diag-idle"}`}>
                          {selectedIndex === i ? "[VIEWING]" : "[IDLE]"}
                        </span>
                      </span>
                    </button>
                    {selectedIndex === i && (
                      <div className="ml-6 pl-4 border-l border-white/[0.04] space-y-3 py-3 reveal d1">
                        <ThumbnailPreview concept={concept} size="lg" />
                        <div>
                          <span className="font-mono text-[10px] text-tx-3 uppercase tracking-wider">Visual</span>
                          <p className="font-mono text-[12px] text-tx-1 mt-0.5">{concept.visual_description}</p>
                        </div>
                        <div>
                          <span className="font-mono text-[10px] text-tx-3 uppercase tracking-wider">Colors</span>
                          <div className="flex gap-1 mt-0.5">
                            {concept.color_palette.map((c, j) => (
                              <ColorSwatch key={j} hex={c} />
                            ))}
                          </div>
                        </div>
                        <div>
                          <span className="font-mono text-[10px] text-tx-3 uppercase tracking-wider">Expression</span>
                          <p className="font-mono text-[12px] text-tx-1 mt-0.5">{concept.facial_expression_hint}</p>
                        </div>
                        <div>
                          <span className="font-mono text-[10px] text-tx-3 uppercase tracking-wider">Background</span>
                          <p className="font-mono text-[12px] text-tx-1 mt-0.5">{concept.background_suggestion}</p>
                        </div>
                        {concept.props.length > 0 && (
                          <div>
                            <span className="font-mono text-[10px] text-tx-3 uppercase tracking-wider">Props</span>
                            <div className="flex flex-wrap gap-1 mt-0.5">
                              {concept.props.map((prop, j) => (
                                <span key={j} className="font-mono text-[10px] text-accent bg-accent/10 px-1.5 py-0.5 rounded-r2">{prop}</span>
                              ))}
                            </div>
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                ))}
              </div>

              <PipelineNav sourceModule="thumbnail-maker" sourceData={{ niche, topic }} />
              <div className="flex items-center gap-3 pt-2 border-t border-white/[0.04]">
                <button onClick={handleReset} className="btn text-[12px]">
                  NEW BATCH
                </button>
              </div>
            </div>
          )}
        </div>

        <div className="card-footer">
          <span className="font-mono text-[10px] tracking-[0.2em] uppercase text-tx-3">
            {step === "input" ? "INPUT" : step === "research" ? "RESEARCH" : "CONCEPTS"}
          </span>
          <span className="font-mono text-[9px] text-center">
            {!isSignedIn ? (
              <span className="text-accent/60">
                {freeActionsLeft > 0 ? `FREE: ${freeActionsLeft} gen` : "FREE: 0 "}
              {!isSignedIn && freeActionsLeft <= 0 && (
                <Link href="/sign-in?redirect_url=%2Fdashboard%2Fthumbnail-maker" className="text-accent/80 hover:text-accent underline">
                  [sign in]
                </Link>
              )}
              </span>
            ) : (
              <span className="text-tx-3">[system ready]</span>
            )}
          </span>
          <span className="font-mono text-[10px] tracking-[0.2em] uppercase text-tx-3">
            {loading ? "BUSY" : step === "research" && patterns ? "PATTERNS READY" : step === "concepts" ? "CONCEPTS READY" : "STANDBY"}
          </span>
        </div>
      </div>

      <SignInModal open={showModal} onClose={closeModal} context="generate thumbnails" />
    </div>
  );
}
