"use client";

import { useState, useEffect, Suspense } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import {
  TONES,
  ALL_SOCIAL_PLATFORMS,
  CAREER_GOALS,
  CONTENT_GOALS,
  EXPERIENCE_LEVELS,
  POSTING_FREQUENCIES,
  CONTENT_FORMATS,
  PLATFORMS,
} from "@/lib/constants";
import {
  getOnboardingStatus,
  completeOnboardingStep,
} from "@/lib/actions";
import {
  saveOnboardingData,
  discoverCompetitors,
  analyzeCompetitorsForOnboarding,
  generateThirtyDayPlan,
  saveOnboardingPlan,
} from "@/lib/actions-onboarding";
import type { OnboardingData } from "@/lib/actions-onboarding";

const ACCENT = "#5e6ad2";
const PRESET_COLORS = ["#5e6ad2", "#828fff", "#4a56b8", "#6b7ad8", "#8b9af5", "#3a46a0"];

const TOTAL_STEPS = 6;

const STEP_LABELS = [
  "Your Niche",
  "Social Links",
  "Career & Audience",
  "Content Style",
  "Competitors",
  "Your Plan",
];

export default function OnboardingPage() {
  return (
    <Suspense fallback={
      <div className="min-h-screen bg-bg-void flex items-center justify-center">
        <div className="flex flex-col items-center gap-4">
          <div className="w-5 h-5 border-2 border-accent border-t-transparent rounded-full animate-spin" />
          <span className="text-[13px] text-tx-3">Loading</span>
        </div>
      </div>
    }>
      <OnboardingContent />
    </Suspense>
  );
}

function OnboardingContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const currentStep = parseInt(searchParams.get("step") || "1", 10);

  const [niche, setNiche] = useState("");
  const [selectedTone, setSelectedTone] = useState("");
  const [selectedColors, setSelectedColors] = useState<string[]>([ACCENT]);

  const [socialLinks, setSocialLinks] = useState<Record<string, string>>({});

  const [careerGoal, setCareerGoal] = useState("");
  const [targetAudience, setTargetAudience] = useState("");
  const [experienceLevel, setExperienceLevel] = useState("");

  const [selectedPlatforms, setSelectedPlatforms] = useState<string[]>([]);
  const [postingFrequency, setPostingFrequency] = useState("");
  const [contentGoals, setContentGoals] = useState<string[]>([]);
  const [contentFormats, setContentFormats] = useState<string[]>([]);
  const [additionalContext, setAdditionalContext] = useState("");

  const [competitorUrls, setCompetitorUrls] = useState<string[]>([""]);
  const [discoveredCompetitors, setDiscoveredCompetitors] = useState<{ name: string; platform: string; url?: string }[]>([]);
  const [autoDiscoverDone, setAutoDiscoverDone] = useState(false);

  const [processing, setProcessing] = useState(false);
  const [processingStatus, setProcessingStatus] = useState("");
  const [saving, setSaving] = useState(false);

  const [generatedPlan, setGeneratedPlan] = useState<{
    overview: string;
    pillars: string[];
    calendar: { day: number; title: string; format: string; platform: string; pillar: string; caption_hook: string; tips: string }[];
  } | null>(null);

  useEffect(() => {
    getOnboardingStatus().then((status) => {
      if (status?.onboardingComplete) {
        router.replace("/dashboard");
      }
    }).catch((e) => console.error("Failed to check onboarding status:", e));
  }, [router]);

  function goToStep(step: number) {
    router.push(`/onboarding?step=${step}`);
  }

  function toggleColor(color: string) {
    setSelectedColors((prev) =>
      prev.includes(color) ? prev.filter((c) => c !== color) : [...prev, color],
    );
  }

  function togglePlatform(p: string) {
    setSelectedPlatforms((prev) =>
      prev.includes(p) ? prev.filter((x) => x !== p) : [...prev, p],
    );
  }

  function toggleContentGoal(g: string) {
    setContentGoals((prev) =>
      prev.includes(g) ? prev.filter((x) => x !== g) : [...prev, g],
    );
  }

  function toggleFormat(f: string) {
    setContentFormats((prev) =>
      prev.includes(f) ? prev.filter((x) => x !== f) : [...prev, f],
    );
  }

  function addCompetitorField() {
    setCompetitorUrls((prev) => [...prev, ""]);
  }

  function updateCompetitorUrl(i: number, val: string) {
    setCompetitorUrls((prev) => {
      const next = [...prev];
      next[i] = val;
      return next;
    });
  }

  function removeCompetitorUrl(i: number) {
    setCompetitorUrls((prev) => prev.filter((_, idx) => idx !== i));
  }

  function updateSocialLink(platform: string, value: string) {
    setSocialLinks((prev) => ({ ...prev, [platform]: value }));
  }

  async function handleStep1Next() {
    if (!niche.trim() || !selectedTone) return;
    setSaving(true);
    try {
      await completeOnboardingStep(2);
      goToStep(2);
    } catch (e) {
      console.error("Step 1 failed:", e);
    } finally {
      setSaving(false);
    }
  }

  async function handleStep2Next() {
    setSaving(true);
    try {
      await completeOnboardingStep(3);
      goToStep(3);
    } catch (e) {
      console.error("Step 2 failed:", e);
    } finally {
      setSaving(false);
    }
  }

  async function handleStep3Next() {
    if (!careerGoal || !targetAudience.trim() || !experienceLevel) return;
    setSaving(true);
    try {
      await completeOnboardingStep(4);
      goToStep(4);
    } catch (e) {
      console.error("Step 3 failed:", e);
    } finally {
      setSaving(false);
    }
  }

  async function handleStep4Next() {
    if (selectedPlatforms.length === 0 || !postingFrequency) return;
    setSaving(true);
    try {
      const onboardingData: OnboardingData = {
        niche: niche.trim(),
        tone: selectedTone,
        colors: selectedColors,
        socialLinks,
        selectedPlatforms,
        careerGoal,
        targetAudience: targetAudience.trim(),
        experienceLevel,
        postingFrequency,
        contentGoals,
        contentFormats,
        competitorUrls: competitorUrls.filter((u) => u.trim()),
        additionalContext: additionalContext.trim(),
      };
      await saveOnboardingData(onboardingData);
      await completeOnboardingStep(5);
      goToStep(5);
    } catch (e) {
      console.error("Step 4 failed:", e);
    } finally {
      setSaving(false);
    }
  }

  async function handleAutoDiscover() {
    setAutoDiscoverDone(true);
    setProcessing(true);
    setProcessingStatus("Searching for competitors in your niche...");
    try {
      const platforms = selectedPlatforms.map((p) => {
        if (p.toLowerCase().includes("youtube")) return "YouTube";
        if (p.toLowerCase().includes("instagram")) return "Instagram";
        if (p.toLowerCase().includes("linkedin")) return "LinkedIn";
        if (p.toLowerCase().includes("tiktok")) return "TikTok";
        return p;
      });
      const result = await discoverCompetitors(niche, [...new Set(platforms)]);
      if (result.ok) {
        setDiscoveredCompetitors(result.data);
      }
    } catch (e) {
      console.error("Auto-discover failed:", e);
    } finally {
      setProcessing(false);
      setProcessingStatus("");
    }
  }

  async function handleGeneratePlan() {
    setProcessing(true);
    setProcessingStatus("Analyzing competitors...");
    try {
      const validUrls = competitorUrls.filter((u) => u.trim());

      const allCompetitors = [
        ...discoveredCompetitors,
        ...validUrls.map((url) => ({ name: url.replace(/^https?:\/\//, "").split("/")[0] || url, platform: "web", url })),
      ];

      let competitorInsights: string | undefined;
      if (allCompetitors.length > 0) {
        setProcessingStatus("Extracting competitor insights...");
        const analysis = await analyzeCompetitorsForOnboarding(niche, allCompetitors);
        if (analysis.ok) {
          competitorInsights = JSON.stringify(analysis.data);
        }
      }

      setProcessingStatus("Building your 30-day content plan...");
      const onboardingData: OnboardingData = {
        niche: niche.trim(),
        tone: selectedTone,
        colors: selectedColors,
        socialLinks,
        selectedPlatforms,
        careerGoal,
        targetAudience: targetAudience.trim(),
        experienceLevel,
        postingFrequency,
        contentGoals,
        contentFormats,
        competitorUrls: competitorUrls.filter((u) => u.trim()),
        additionalContext: additionalContext.trim(),
      };

      const planResult = await generateThirtyDayPlan(onboardingData, competitorInsights);
      if (!planResult.ok) throw new Error(planResult.error);

      setProcessingStatus("Saving your plan...");
      const saved = await saveOnboardingPlan(
        `${niche} — 30-Day Content Plan`,
        planResult.data,
        allCompetitors,
        competitorInsights ? JSON.parse(competitorInsights) : null,
      );

      if (!saved.ok) throw new Error(saved.error);

      setGeneratedPlan(planResult.data);
      setProcessing(false);
      setProcessingStatus("");
      goToStep(6);
    } catch (e) {
      setProcessing(false);
      setProcessingStatus("");
      console.error("Plan generation failed:", e);
      alert("Something went wrong. Please try again.");
    }
  }

  async function handleFinish() {
    router.push("/dashboard");
  }

  const stepIndex = currentStep - 1;
  const progress = ((stepIndex + 1) / TOTAL_STEPS) * 100;

  const stepCard = (content: React.ReactNode) => (
    <div className="card" style={{ padding: '24px' }}>
      {content}
    </div>
  );

  return (
    <div className="min-h-screen bg-bg-void flex flex-col items-center justify-center p-6 relative overflow-hidden">
      <div className="w-full max-w-xl space-y-8 relative z-10">
        <div className="text-center">
          <div className="w-10 h-10 rounded-xl bg-accent flex items-center justify-center mx-auto mb-3">
            <span className="text-[18px] font-bold text-accent-on">C</span>
          </div>
          <h1 className="font-display text-[26px] font-semibold text-tx-1 tracking-[-0.6px]">Welcome to ContentOS</h1>
          <p className="text-[14px] text-tx-3 mt-1">
            Let&apos;s set up your content engine in {TOTAL_STEPS} steps
          </p>
        </div>

        <div className="w-full h-[2px] bg-white/[0.04] rounded-full overflow-hidden">
          <div
            className="h-full bg-accent rounded-full transition-all duration-500"
            style={{ width: `${progress}%` }}
          />
        </div>

        <div className="flex justify-center items-center gap-2 flex-wrap">
          {STEP_LABELS.map((label, i) => (
            <div key={i} className={`flex items-center gap-1.5 transition-all ${i <= stepIndex ? "opacity-100" : "opacity-30"}`}>
              <div className={`w-[20px] h-[20px] rounded-full flex items-center justify-center text-[10px] font-medium transition-all ${
                i <= stepIndex ? "bg-accent text-accent-on" : "bg-white/[0.04] text-tx-3"
              }`}>
                {i + 1}
              </div>
              <span className={`text-[11px] font-medium hidden sm:block ${i <= stepIndex ? "text-tx-2" : "text-tx-3"}`}>
                {label}
              </span>
              {i < TOTAL_STEPS - 1 && (
                <div className={`w-4 h-px ${i < stepIndex ? "bg-accent/50" : "bg-white/[0.04]"}`} />
              )}
            </div>
          ))}
        </div>

        {currentStep === 1 && stepCard(
          <div className="space-y-6">
            <div>
              <h2 className="font-display text-[18px] font-semibold text-tx-1 tracking-[-0.4px]">What&apos;s your niche?</h2>
              <p className="text-[14px] text-tx-3 mt-1">Tell us what you create content about</p>
            </div>

            <div className="field">
              <label className="field-label">Your Niche</label>
              <input
                value={niche}
                onChange={(e) => setNiche(e.target.value)}
                placeholder="e.g. Tech, Fitness, Personal Finance, Lifestyle..."
                className="input"
                autoFocus
              />
            </div>

            <div className="field">
              <label className="field-label">Your Voice &amp; Tone</label>
              <div className="flex flex-wrap gap-2">
                {TONES.map((tone) => (
                  <button
                    key={tone}
                    onClick={() => setSelectedTone(tone === selectedTone ? "" : tone)}
                    className={`px-4 h-[36px] rounded-lg border text-[13px] transition-all font-medium ${
                      tone === selectedTone
                        ? "border-accent/40 bg-accent/10 text-accent"
                        : "border-white/[0.06] bg-surface text-tx-2 hover:border-accent/30 hover:text-tx-1"
                    }`}
                  >
                    {tone}
                  </button>
                ))}
              </div>
            </div>

            <div className="field">
              <label className="field-label">Brand Colors</label>
              <div className="flex gap-3">
                {PRESET_COLORS.map((color) => (
                  <button
                    key={color}
                    onClick={() => toggleColor(color)}
                    className="w-9 h-9 rounded-full transition-all cursor-pointer relative"
                    style={{ backgroundColor: color }}
                  >
                    {selectedColors.includes(color) && (
                      <span className="absolute inset-0 rounded-full border-2 border-white"
                        style={{ boxShadow: `0 0 0 2px ${color}` }}
                      />
                    )}
                  </button>
                ))}
              </div>
            </div>

            <button
              onClick={handleStep1Next}
              disabled={!niche.trim() || !selectedTone || saving}
              className="btn btn-primary w-full justify-center btn-md"
            >
              {saving ? "Saving..." : "Continue"}
            </button>
          </div>
        )}

        {currentStep === 2 && stepCard(
          <div className="space-y-6">
            <div>
              <h2 className="font-display text-[18px] font-semibold text-tx-1 tracking-[-0.4px]">Your Social Media Links</h2>
              <p className="text-[14px] text-tx-3 mt-1">Share your existing profiles so we can research your presence</p>
            </div>

            <div className="space-y-3">
              {ALL_SOCIAL_PLATFORMS.map((platform) => (
                <div key={platform} className="field">
                  <label className="field-label">{platform}</label>
                  <input
                    value={socialLinks[platform] || ""}
                    onChange={(e) => updateSocialLink(platform, e.target.value)}
                    placeholder={`${platform.toLowerCase().replace(/\s+\/.*$/, "")}.com/yourhandle`}
                    className="input"
                  />
                </div>
              ))}
            </div>

            <button
              onClick={handleStep2Next}
              disabled={saving}
              className="btn btn-primary w-full justify-center btn-md"
            >
              {saving ? "Saving..." : "Continue"}
            </button>
          </div>
        )}

        {currentStep === 3 && stepCard(
          <div className="space-y-6">
            <div>
              <h2 className="font-display text-[18px] font-semibold text-tx-1 tracking-[-0.4px]">Career &amp; Audience</h2>
              <p className="text-[14px] text-tx-3 mt-1">Help us understand your goals</p>
            </div>

            <div className="field">
              <label className="field-label">What brings you here?</label>
              <div className="space-y-2">
                {CAREER_GOALS.map((goal) => (
                  <button
                    key={goal}
                    onClick={() => setCareerGoal(goal === careerGoal ? "" : goal)}
                    className={`w-full flex items-center gap-3 p-3 rounded-xl border text-left text-[14px] transition-all ${
                      goal === careerGoal
                        ? "border-accent/30 bg-accent/05 text-accent"
                        : "border-white/[0.05] bg-surface text-tx-2 hover:border-accent/20"
                    }`}
                  >
                    <div className={`w-4 h-4 rounded-full border-2 flex-shrink-0 flex items-center justify-center ${
                      goal === careerGoal ? "border-accent" : "border-white/10"
                    }`}>
                      {goal === careerGoal && <div className="w-2 h-2 rounded-full bg-accent" />}
                    </div>
                    {goal}
                  </button>
                ))}
              </div>
            </div>

            <div className="field">
              <label className="field-label">Target Audience</label>
              <input
                value={targetAudience}
                onChange={(e) => setTargetAudience(e.target.value)}
                placeholder="e.g. Indian Gen Z professionals interested in personal finance"
                className="input"
              />
            </div>

            <div className="field">
              <label className="field-label">Experience Level</label>
              <div className="space-y-2">
                {EXPERIENCE_LEVELS.map((level) => (
                  <button
                    key={level.value}
                    onClick={() => setExperienceLevel(level.value === experienceLevel ? "" : level.value)}
                    className={`w-full flex items-center gap-3 p-3 rounded-xl border text-left text-[14px] transition-all ${
                      level.value === experienceLevel
                        ? "border-accent/30 bg-accent/05 text-accent"
                        : "border-white/[0.05] bg-surface text-tx-2 hover:border-accent/20"
                    }`}
                  >
                    <div className={`w-4 h-4 rounded-full border-2 flex-shrink-0 flex items-center justify-center ${
                      level.value === experienceLevel ? "border-accent" : "border-white/10"
                    }`}>
                      {level.value === experienceLevel && <div className="w-2 h-2 rounded-full bg-accent" />}
                    </div>
                    {level.label}
                  </button>
                ))}
              </div>
            </div>

            <button
              onClick={handleStep3Next}
              disabled={!careerGoal || !targetAudience.trim() || !experienceLevel || saving}
              className="btn btn-primary w-full justify-center btn-md"
            >
              {saving ? "Saving..." : "Continue"}
            </button>
          </div>
        )}

        {currentStep === 4 && stepCard(
          <div className="space-y-6">
            <div>
              <h2 className="font-display text-[18px] font-semibold text-tx-1 tracking-[-0.4px]">Content Style &amp; Platforms</h2>
              <p className="text-[14px] text-tx-3 mt-1">Where and how often will you create?</p>
            </div>

            <div className="field">
              <label className="field-label">Where do you want to post? (select all)</label>
              <div className="space-y-2">
                {PLATFORMS.map((p) => (
                  <button
                    key={p}
                    onClick={() => togglePlatform(p)}
                    className={`w-full flex items-center gap-3 p-3 rounded-xl border text-left text-[14px] transition-all ${
                      selectedPlatforms.includes(p)
                        ? "border-accent/30 bg-accent/05 text-accent"
                        : "border-white/[0.05] bg-surface text-tx-2 hover:border-accent/20"
                    }`}
                  >
                    <div className={`w-4 h-4 rounded border-2 flex-shrink-0 flex items-center justify-center ${
                      selectedPlatforms.includes(p) ? "border-accent bg-accent/20" : "border-white/10"
                    }`}>
                      {selectedPlatforms.includes(p) && (
                        <span className="text-[10px] text-accent">&#10003;</span>
                      )}
                    </div>
                    {p}
                  </button>
                ))}
              </div>
            </div>

            <div className="field">
              <label className="field-label">How often can you post?</label>
              <div className="flex flex-wrap gap-2">
                {POSTING_FREQUENCIES.map((freq) => (
                  <button
                    key={freq.value}
                    onClick={() => setPostingFrequency(freq.value === postingFrequency ? "" : freq.value)}
                    className={`px-4 h-[36px] rounded-lg border text-[13px] transition-all font-medium ${
                      freq.value === postingFrequency
                        ? "border-accent/40 bg-accent/10 text-accent"
                        : "border-white/[0.06] bg-surface text-tx-2 hover:border-accent/30 hover:text-tx-1"
                    }`}
                  >
                    {freq.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="field">
              <label className="field-label">What are your content goals? (select all)</label>
              <div className="flex flex-wrap gap-2">
                {CONTENT_GOALS.map((goal) => (
                  <button
                    key={goal}
                    onClick={() => toggleContentGoal(goal)}
                    className={`px-4 h-[36px] rounded-lg border text-[13px] transition-all font-medium ${
                      contentGoals.includes(goal)
                        ? "border-accent/40 bg-accent/10 text-accent"
                        : "border-white/[0.06] bg-surface text-tx-2 hover:border-accent/30 hover:text-tx-1"
                    }`}
                  >
                    {goal}
                  </button>
                ))}
              </div>
            </div>

            <div className="field">
              <label className="field-label">Preferred content formats (select all)</label>
              <div className="flex flex-wrap gap-2">
                {CONTENT_FORMATS.map((fmt) => (
                  <button
                    key={fmt}
                    onClick={() => toggleFormat(fmt)}
                    className={`px-4 h-[36px] rounded-lg border text-[13px] transition-all font-medium ${
                      contentFormats.includes(fmt)
                        ? "border-accent/40 bg-accent/10 text-accent"
                        : "border-white/[0.06] bg-surface text-tx-2 hover:border-accent/30 hover:text-tx-1"
                    }`}
                  >
                    {fmt}
                  </button>
                ))}
              </div>
            </div>

            <div className="field">
              <label className="field-label">Anything else we should know?</label>
              <textarea
                value={additionalContext}
                onChange={(e) => setAdditionalContext(e.target.value)}
                placeholder="Budget, tools you use, specific goals, struggles..."
                className="input min-h-[80px] resize-y"
                rows={3}
              />
            </div>

            <button
              onClick={handleStep4Next}
              disabled={selectedPlatforms.length === 0 || !postingFrequency || saving}
              className="btn btn-primary w-full justify-center btn-md"
            >
              {saving ? "Saving..." : "Continue"}
            </button>
          </div>
        )}

        {currentStep === 5 && stepCard(
          <div className="space-y-6">
            <div>
              <h2 className="font-display text-[18px] font-semibold text-tx-1 tracking-[-0.4px]">Competitor Research</h2>
              <p className="text-[14px] text-tx-3 mt-1">Add competitor URLs or let us discover them automatically</p>
            </div>

            {!autoDiscoverDone && (
              <button
                onClick={handleAutoDiscover}
                disabled={processing}
                className="btn btn-secondary w-full justify-center btn-md"
              >
                {processing ? "Searching..." : "Auto-discover competitors in my niche"}
              </button>
            )}

            {autoDiscoverDone && discoveredCompetitors.length > 0 && (
              <div className="space-y-2">
                <label className="field-label">Discovered competitors</label>
                {discoveredCompetitors.map((c, i) => (
                  <div key={i} className="flex items-center gap-2 p-2.5 rounded-lg bg-surface border border-bd-2 text-[13px] text-tx-2">
                    <span className="w-1.5 h-1.5 rounded-full bg-accent/60 flex-shrink-0" />
                    <span className="font-medium text-tx-1">{c.name}</span>
                    <span className="text-tx-4">on {c.platform}</span>
                  </div>
                ))}
              </div>
            )}

            {autoDiscoverDone && discoveredCompetitors.length === 0 && (
              <p className="text-[13px] text-tx-4">No competitors auto-discovered. Add them manually below.</p>
            )}

            <div className="field">
              <label className="field-label">Add competitor URLs manually (optional)</label>
              <div className="space-y-2">
                {competitorUrls.map((url, i) => (
                  <div key={i} className="flex gap-2">
                    <input
                      value={url}
                      onChange={(e) => updateCompetitorUrl(i, e.target.value)}
                      placeholder="https://youtube.com/@channel or https://instagram.com/handle"
                      className="input flex-1"
                    />
                    {competitorUrls.length > 1 && (
                      <button
                        onClick={() => removeCompetitorUrl(i)}
                        className="w-9 h-9 rounded-lg border border-bd-2 text-tx-3 hover:text-red-400 hover:border-red-400/30 text-[16px] flex items-center justify-center flex-shrink-0"
                      >
                        &times;
                      </button>
                    )}
                  </div>
                ))}
              </div>
              <button
                onClick={addCompetitorField}
                className="mt-2 text-[12px] text-accent/70 hover:text-accent"
              >
                + Add another
              </button>
            </div>

            <button
              onClick={handleGeneratePlan}
              disabled={processing}
              className="btn btn-primary w-full justify-center btn-md"
            >
              {processing ? "Generating your plan..." : "Generate my 30-day plan"}
            </button>

            {processing && (
              <div className="flex flex-col items-center gap-3 py-4">
                <div className="w-5 h-5 border-2 border-accent border-t-transparent rounded-full animate-spin" />
                <span className="text-[13px] text-tx-3">{processingStatus}</span>
              </div>
            )}
          </div>
        )}

        {currentStep === 6 && generatedPlan && stepCard(
          <div className="space-y-6">
            <div className="text-center">
              <div className="w-16 h-16 rounded-2xl bg-accent/10 border border-accent/20 flex items-center justify-center mx-auto">
                <span className="text-[28px] text-accent">&#10003;</span>
              </div>
              <h2 className="font-display text-[20px] font-semibold text-tx-1 tracking-[-0.4px] mt-4">Your 30-Day Plan is Ready!</h2>
              <p className="text-[14px] text-tx-3 mt-1">{generatedPlan.overview}</p>
            </div>

            <div className="space-y-2">
              <label className="field-label">Content Pillars</label>
              <div className="flex flex-wrap gap-2">
                {generatedPlan.pillars.map((p, i) => (
                  <span key={i} className="px-3 h-[28px] rounded-md bg-accent/10 border border-accent/20 text-accent text-[12px] font-medium flex items-center">
                    {p}
                  </span>
                ))}
              </div>
            </div>

            <div className="space-y-2 max-h-[300px] overflow-y-auto">
              <label className="field-label">30-Day Calendar Preview</label>
              {generatedPlan.calendar.slice(0, 10).map((day, i) => (
                <div key={i} className="flex items-start gap-3 p-3 rounded-lg bg-surface border border-bd-2">
                  <div className="w-8 h-8 rounded-lg bg-accent/10 border border-accent/20 flex items-center justify-center flex-shrink-0">
                    <span className="text-[12px] font-bold text-accent">D{day.day}</span>
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="text-[14px] font-medium text-tx-1">{day.title}</div>
                    <div className="text-[12px] text-tx-4 mt-0.5">
                      {day.platform} &middot; {day.format} &middot; {day.pillar}
                    </div>
                  </div>
                </div>
              ))}
              {generatedPlan.calendar.length > 10 && (
                <p className="text-[12px] text-tx-4 text-center pt-1">
                  + {generatedPlan.calendar.length - 10} more days
                </p>
              )}
            </div>

            <div className="card p-4 space-y-2">
              <div className="flex items-center gap-2 text-[14px] text-ok">
                <span>&#10003;</span> Brand kit configured
              </div>
              <div className="flex items-center gap-2 text-[14px] text-ok">
                <span>&#10003;</span> Competitor research completed
              </div>
              <div className="flex items-center gap-2 text-[14px] text-ok">
                <span>&#10003;</span> 30-day content plan generated
              </div>
            </div>

            <button
              onClick={handleFinish}
              className="btn btn-primary w-full justify-center btn-md"
            >
              Go to Dashboard
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
