"use client";

import { useState, useRef, useEffect } from "react";
import Link from "next/link";
import { useAuth } from "@clerk/nextjs";
import { analyzeTranscript, saveEditingBrief } from "@/lib/actions-video-brief";
import { useAuthGate } from "@/lib/use-auth-gate";
import { PipelineNav } from "@/components/pipeline-nav";
import { SignInModal } from "@/components/auth/sign-in-modal";

type Step = "input" | "results";

const EDITING_STYLES = ["Fast-cut", "Storytelling", "Educational", "Cinematic"];

interface EditPoint {
  timestamp: string;
  type: "hook" | "key_point" | "transition" | "cta";
  description: string;
}

interface BrollKeyword {
  timestamp: string;
  keywords: string[];
}

interface EditingBrief {
  analysis: {
    hook_moment: string;
    edit_points: EditPoint[];
    retention_markers: string[];
    section_breaks: { timestamp: string; label: string }[];
    pacing_suggestion: string;
  };
  broll_keywords: BrollKeyword[];
  caption_style: string;
  caption_examples: string[];
}

function BootLoader() {
  const steps = ["ANALYZING TRANSCRIPT", "IDENTIFYING EDIT POINTS", "GENERATING B-ROLL LIST"];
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

const typeColors: Record<string, string> = {
  hook: "text-accent border-accent/20 bg-accent/5",
  key_point: "text-accent border-accent/20 bg-accent/5",
  transition: "text-accent border-accent/20 bg-accent/5",
  cta: "text-ok border-ok/20 bg-ok/5",
};

export default function VideoBriefPage() {
  const [step, setStep] = useState<Step>("input");
  const [loading, setLoading] = useState(false);
  const [transcript, setTranscript] = useState("");
  const [videoLength, setVideoLength] = useState<"short" | "long">("short");
  const [style, setStyle] = useState("");
  const [brief, setBrief] = useState<EditingBrief | null>(null);
  const [error, setError] = useState("");
  const outputRef = useRef<HTMLDivElement>(null);
  const { isSignedIn } = useAuth();
  const { showModal, gate, closeModal, freeActionsLeft, savePreviewState, restorePreviewState } = useAuthGate("analyze transcript");

  useEffect(() => {
    const saved = restorePreviewState<{ brief: EditingBrief | null; step: Step }>();
    if (saved) {
      setBrief(saved.brief ?? null);
      setStep(saved.step ?? "input");
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const valid = transcript.trim().length > 20;

  async function handleAnalyze() {
    if (!valid) return;
    savePreviewState({ brief, step });
    gate(async () => {
      setLoading(true);
      setError("");
      try {
        const result = await analyzeTranscript(transcript, videoLength, style);
        if (!result.ok) { setError(result.error); setLoading(false); return; }
        setBrief(result.data);
        setStep("results");
        setTimeout(() => outputRef.current?.scrollIntoView({ behavior: "smooth", block: "start" }), 100);
      } catch (e) {
        setError(e instanceof Error ? e.message : "Analysis failed");
      }
      setLoading(false);
    });
  }

  async function handleSave() {
    if (!brief) return;
    savePreviewState({ brief, step });
    gate(async () => {
      try {
        const result = await saveEditingBrief("Editing Brief", brief);
        if (!result.ok) { setError(result.error); return; }
      } catch (e) {
        setError(e instanceof Error ? e.message : "Save failed");
      }
    });
  }

  function handleReset() {
    setStep("input");
    setBrief(null);
    setError("");
  }

  const isInputStep = step === "input" && !loading;
  const isResultsStep = step === "results" && !loading;

  return (
    <div className="max-w-3xl space-y-6 relative z-10">
      <div>
        <p className="sec-eyebrow">
          <span className="sec-eyebrow-dot" />
          Module :: Brief
        </p>
        <h1 className="sec-title !text-[28px]">Video Brief</h1>
        <p className="sec-desc !text-[13px]">
          Transcript &rarr; editing brief + full B-roll list
        </p>
      </div>

      <div className="card">

        <div className="card-header">
          <span className="font-mono text-[10px] tracking-[0.24em] uppercase text-tx-3">MODULE</span>
          <span className="font-mono text-[9px] text-tx-3">|</span>
          <span className="font-mono text-[10px] tracking-[0.24em] uppercase text-accent/70">VIDEO BRIEF</span>
          <div className="flex-1" />
          <span className="font-mono text-[10px] tracking-[0.1em] text-tx-3">{"\u2022\u2022\u2022\u2022\u2022\u2022\u2022\u2022"}</span>
        </div>

        <div className="card-body p-6 space-y-6">
          {loading && <BootLoader />}

          {error && (
            <div className="font-mono text-[14px] text-err bg-err/10 border border-err/20 rounded-r3 p-3">
              <span className="text-err">[ERROR]</span> {error}
              <button onClick={() => setError("")} className="ml-2 text-err/60 hover:text-err underline">dismiss</button>
            </div>
          )}

          {isInputStep && (
            <>
              <div className="reveal d1">
                <label className="field-label text-[11px] mb-2">TRANSCRIPT / SCRIPT</label>
                <textarea
                  value={transcript}
                  onChange={(e) => setTranscript(e.target.value)}
                  placeholder="Paste your full video transcript or script here..."
                  className="textarea min-h-[200px] resize-y"
                  rows={8}
                  autoFocus
                />
              </div>

              <div className="reveal d2">
                <label className="field-label text-[11px] mb-2">VIDEO_LENGTH</label>
                <div className="space-y-1">
                  <button
                    onClick={() => setVideoLength("short")}
                    className={`option ${videoLength === "short" ? "active" : ""}`}
                  >
                    <span className="option-arrow">
                      {videoLength === "short" ? "\u25B6" : ">>"}
                    </span>
                    <span className="option-label">Short-form (under 90s)</span>
                    <span className={`diag-badge ${videoLength === "short" ? "diag-ok" : "diag-idle"}`}>
                      {videoLength === "short" ? "[ACTIVE]" : "[IDLE]"}
                    </span>
                  </button>
                  <button
                    onClick={() => setVideoLength("long")}
                    className={`option ${videoLength === "long" ? "active" : ""}`}
                  >
                    <span className="option-arrow">
                      {videoLength === "long" ? "\u25B6" : ">>"}
                    </span>
                    <span className="option-label">Long-form (8+ minutes)</span>
                    <span className={`diag-badge ${videoLength === "long" ? "diag-ok" : "diag-idle"}`}>
                      {videoLength === "long" ? "[ACTIVE]" : "[IDLE]"}
                    </span>
                  </button>
                </div>
              </div>

              <div className="reveal d3">
                <label className="field-label text-[11px] mb-2">EDITING_STYLE <span className="text-tx-3">(optional)</span></label>
                <div className="space-y-1">
                  {EDITING_STYLES.map((s, i) => (
                    <button
                      key={s}
                      onClick={() => setStyle(s === style ? "" : s)}
                      className={`option ${s === style ? "active" : ""}`}
                      style={{ animationDelay: `${0.1 + i * 0.08}s` }}
                    >
                      <span className="option-arrow">
                        {s === style ? "\u25B6" : ">>"}
                      </span>
                      <span className="option-label">{s}</span>
                      <span className={`diag-badge ${s === style ? "diag-ok" : "diag-idle"}`}>
                        {s === style ? "[SELECTED]" : "[IDLE]"}
                      </span>
                    </button>
                  ))}
                </div>
              </div>

              <div className="reveal d4 flex items-center gap-3 pt-2 border-t border-white/[0.04]">
                <button
                  onClick={handleAnalyze}
                  disabled={!valid}
                  className="btn btn-primary disabled:opacity-30 disabled:cursor-not-allowed"
                >
                  ANALYZE TRANSCRIPT
                </button>
                {!valid && (
                  <span className="font-mono text-[11px] text-tx-3 tracking-wider">NEED MORE TEXT</span>
                )}
              </div>
            </>
          )}

          {isResultsStep && brief && (
            <div ref={outputRef} className="space-y-6">
              <div className="flex items-center justify-between reveal d1">
                <label className="field-label text-[11px] mb-0">EDITING_BRIEF</label>
                <div className="flex items-center gap-2">
                  <button onClick={handleSave} className="btn text-[12px]">
                    {"[SAVE]"}
                  </button>
                  <button onClick={handleAnalyze} className="btn text-[12px]">
                    {"[REGEN]"}
                  </button>
                </div>
              </div>

              <div className="card reveal d2" style={{ background: "rgba(0,0,0,0.25)" }}>
                <div className="card-header">
                  <span className="w-2 h-2 rounded-full bg-accent/60" />
                  <span className="font-mono text-[13px] font-semibold text-tx-1 tracking-tight ml-2">Hook Moment</span>
                  <div className="flex-1" />
                  <span className="font-mono text-[10px] text-accent">{brief.analysis.hook_moment}</span>
                </div>
                <div className="card-body p-4 space-y-3">
                  <div>
                    <span className="font-mono text-[11px] text-tx-3 uppercase tracking-wider">Edit Points</span>
                    <div className="space-y-1 mt-1">
                      {brief.analysis.edit_points.map((ep, i) => (
                        <div key={i} className="flex items-start gap-2 py-1 border-b border-white/[0.02] last:border-0">
                          <span className="font-mono text-[10px] text-tx-3 w-12 flex-shrink-0">{ep.timestamp}</span>
                          <span className={`font-mono text-[10px] tracking-wider uppercase px-1 py-0.5 border rounded-sm ${typeColors[ep.type] || typeColors.key_point}`}>
                            {ep.type}
                          </span>
                          <span className="font-mono text-[12px] text-tx-1">{ep.description}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                  <div className="pt-2 border-t border-white/[0.04]">
                    <span className="font-mono text-[11px] text-tx-3 uppercase tracking-wider">Pacing</span>
                    <p className="font-mono text-[12px] text-tx-1 mt-1 italic">{brief.analysis.pacing_suggestion}</p>
                  </div>
                </div>
              </div>

              <div className="card reveal d3" style={{ background: "rgba(0,0,0,0.25)" }}>
                <div className="card-header">
                  <span className="w-2 h-2 rounded-full bg-accent/60" />
                  <span className="font-mono text-[13px] font-semibold text-tx-1 tracking-tight ml-2">B-Roll Keywords</span>
                </div>
                <div className="card-body p-4 space-y-3">
                  {brief.broll_keywords.map((br, i) => (
                    <div key={i} className="flex items-start gap-2">
                      <span className="font-mono text-[10px] text-accent/60 w-12 flex-shrink-0">{br.timestamp}</span>
                      <div className="flex flex-wrap gap-1">
                        {br.keywords.map((kw, j) => (
                          <span key={j} className="font-mono text-[11px] text-tx-1 bg-white/[0.03] px-1.5 py-0.5 rounded-r2">{kw}</span>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div className="card reveal d4" style={{ background: "rgba(0,0,0,0.25)" }}>
                <div className="card-header">
                  <span className="w-2 h-2 rounded-full bg-accent/60" />
                  <span className="font-mono text-[13px] font-semibold text-tx-1 tracking-tight ml-2">{brief.caption_style}</span>
                </div>
                <div className="card-body p-4 space-y-2">
                  {brief.caption_examples.map((ex, i) => (
                    <div key={i} className="font-mono text-[12px] text-tx-1 bg-white/[0.02] p-2 rounded-r2 italic">
                      &ldquo;{ex}&rdquo;
                    </div>
                  ))}
                </div>
              </div>

              <PipelineNav sourceModule="video-brief" sourceData={{}} />
              <div className="flex items-center gap-3 pt-2 border-t border-white/[0.04]">
                <button onClick={handleReset} className="btn text-[12px]">
                  NEW BRIEF
                </button>
              </div>
            </div>
          )}
        </div>

        <div className="card-footer">
          <span className="font-mono text-[10px] tracking-[0.2em] uppercase text-tx-3">
            {step === "input" ? "INPUT" : "RESULTS"}
          </span>
          <span className="font-mono text-[9px] text-center">
            {!isSignedIn ? (
              <span className="text-accent/60">
                {freeActionsLeft > 0 ? `FREE: ${freeActionsLeft} gen` : "FREE: 0 "}
              {!isSignedIn && freeActionsLeft <= 0 && (
                <Link href="/sign-in?redirect_url=%2Fdashboard%2Fvideo-brief" className="text-accent/80 hover:text-accent underline">
                  [sign in]
                </Link>
              )}
              </span>
            ) : (
              <span className="text-tx-3">[system ready]</span>
            )}
          </span>
          <span className="font-mono text-[10px] tracking-[0.2em] uppercase text-tx-3">
            {loading ? "BUSY" : "STANDBY"}
          </span>
        </div>
      </div>

      <SignInModal open={showModal} onClose={closeModal} context="analyze transcript" />
    </div>
  );
}
