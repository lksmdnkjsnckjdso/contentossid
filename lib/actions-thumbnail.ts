"use server";

import { auth } from "@clerk/nextjs/server";
import { generateJSON } from "@/lib/ai";
import { generateThumbnailImage } from "@/lib/image";
import { db } from "@/lib/drizzle";
import { users, projects, contentOutputs } from "@/db/schema";
import { eq } from "drizzle-orm";

export interface ThumbnailConcept {
  concept_name: string;
  headline_text: string;
  visual_description: string;
  color_palette: string[];
  facial_expression_hint: string;
  background_suggestion: string;
  props: string[];
}

export interface GeneratedThumbnail {
  concept: ThumbnailConcept;
  storageUrl: string;
}

interface ThumbnailResponse {
  concepts: ThumbnailConcept[];
}

export interface ThumbnailPattern {
  type: string;
  percentage: number;
}

export interface NicheThumbnailReport {
  patterns_found: boolean;
  thumbnail_count: number;
  dominant_colors_across_niche: string[];
  composition_breakdown: ThumbnailPattern[];
  most_common_composition: string;
  expression_breakdown: ThumbnailPattern[];
  most_common_expression: string;
  text_overlay_percentage: number;
  face_present_percentage: number;
  contrast_breakdown: ThumbnailPattern[];
  most_common_contrast: string;
  most_common_color_style: string;
  top_ctr_factors: { factor: string; frequency: number }[];
  winning_formula: {
    composition: string;
    expression: string;
    contrast: string;
    color_style: string;
    text_overlay: boolean;
  };
}

export async function researchNicheThumbnails(niche: string, platform: string) {
  try {
    const pythonPath = process.platform === "win32" ? "python" : "python3";
    const { execSync } = await import("child_process");
    const toolPath = "tools/thumbnail_analyzer.py";
    const output = execSync(
      `${pythonPath} ${toolPath} --niche "${niche.replace(/"/g, '\\"')}" --platform ${platform} --count 15`,
      { encoding: "utf-8", timeout: 60000 }
    );
    const parsed = JSON.parse(output);
    if (parsed.error) {
      return { ok: false as const, error: parsed.error, data: null };
    }
    return { ok: true as const, data: parsed as NicheThumbnailReport & { niche: string; platform: string; videos_analyzed: number } };
  } catch (e) {
    return { ok: false as const, error: e instanceof Error ? e.message : "Thumbnail research failed", data: null };
  }
}

export async function generateThumbnails(topic: string, platform: string, audience: string, nichePatterns?: NicheThumbnailReport | null) {
  try {
    let prompt = `Topic: ${topic}. Platform: ${platform}. Audience: ${audience}.`;
    if (nichePatterns?.patterns_found) {
      prompt += `\n\nNiche thumbnail research findings:
- Winning composition: ${nichePatterns.winning_formula.composition} (most common)
- Best expression: ${nichePatterns.winning_formula.expression}
- Dominant contrast: ${nichePatterns.winning_formula.contrast}
- Color style trend: ${nichePatterns.winning_formula.color_style}
- Text overlay used: ${nichePatterns.winning_formula.text_overlay ? "Yes" : "No"}
- Top colors in niche: ${nichePatterns.dominant_colors_across_niche.join(", ")}
- Face in frame: ${nichePatterns.face_present_percentage}% of top thumbnails
- Top CTR factors: ${nichePatterns.top_ctr_factors.map(f => f.factor).join(", ")}`;
    }
    const result = await generateJSON<ThumbnailResponse>({
      systemPrompt: `You are a thumbnail strategist. Generate 5 unique thumbnail concepts. Each concept must have: concept_name (string), headline_text (string — 2-5 words, CTR-optimized), visual_description (string), color_palette (array of 3-4 hex colors), facial_expression_hint (string), background_suggestion (string), props (array of strings). Return as JSON with a "concepts" array.${nichePatterns?.patterns_found ? " Base concepts on the niche research findings provided — align with proven patterns while keeping each concept distinct." : ""}`,
      prompt: prompt,
      temperature: 0.8,
    });
    return { ok: true as const, data: result.concepts };
  } catch (e) {
    return { ok: false as const, error: e instanceof Error ? e.message : "Generation failed" };
  }
}

export async function generateThumbnailImages(concepts: ThumbnailConcept[]) {
  try {
    const thumbnails: GeneratedThumbnail[] = [];
    for (const concept of concepts) {
      const image = await generateThumbnailImage(concept);
      thumbnails.push({ concept, storageUrl: image.storageUrl ?? "" });
    }
    return { ok: true as const, data: thumbnails };
  } catch (e) {
    return { ok: false as const, error: e instanceof Error ? e.message : "Image generation failed" };
  }
}

export async function saveThumbnailBrief(title: string, concepts: ThumbnailConcept[], thumbnails?: GeneratedThumbnail[], nichePatterns?: NicheThumbnailReport | null) {
  try {
    const sess = await auth();
    const userId = sess.userId;
    if (!userId) return { ok: false as const, error: "You need to sign in first" };

    const user = await db.select().from(users).where(eq(users.clerkId, userId)).then((r) => r[0]);
    if (!user) return { ok: false as const, error: "Account not found. Try signing in again." };

    const [project] = await db.insert(projects).values({
      userId: user.id,
      module: "thumbnail-maker",
      title,
      status: "completed",
    }).returning();

    await db.insert(contentOutputs).values({
      projectId: project.id,
      type: "thumbnail_brief",
      contentJson: { concepts, thumbnails, nichePatterns } as unknown as Record<string, unknown>,
      version: 1,
    });

    return { ok: true as const, data: project };
  } catch (e) {
    const msg = e instanceof Error ? e.message : "Save failed";
    console.error("Save thumbnail error:", msg);
    return { ok: false as const, error: msg.includes("ECONNREFUSED") || msg.includes("connection") ? "Database connection failed. Check SUPABASE_DATABASE_URL." : msg };
  }
}
