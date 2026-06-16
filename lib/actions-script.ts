"use server";

import { auth } from "@clerk/nextjs/server";
import { generateJSON } from "@/lib/ai";
import { db } from "@/lib/drizzle";
import { users, projects, contentOutputs } from "@/db/schema";
import { eq } from "drizzle-orm";

interface Hook {
  id: string;
  hook_text: string;
  framework: string;
}

interface ScriptSection {
  timestamp: string;
  content: string;
  broll: string;
}

interface FullScript {
  title: string;
  sections: ScriptSection[];
  cta: string;
}

export async function generateHooks(topic: string, audience: string, platform: string, tone: string) {
  try {
    const hooks = await generateJSON<{ hooks: Hook[] }>({
      systemPrompt: `You are a hook specialist for content creators. Generate 5 high-impact hooks. Every hook MUST follow the "common belief + contradiction + net new value" pattern: first state a widely held belief the audience has, then contradict it, then hint at the new value they'll get. The insight in each hook must be non-obvious — something that makes the viewer think "I never thought of it that way." Return as JSON with a "hooks" array, each with fields: id (string), hook_text (string), framework (string — use "Common Belief + Contradiction").`,
      prompt: `Topic: ${topic}. Audience: ${audience}. Platform: ${platform}. Tone: ${tone}. Generate hooks that state a common belief, contradict it, and deliver net new value. The insight must be non-obvious and highly tactical. Make the audience feel seen first, then challenge them.`,
    });
    return { ok: true as const, data: hooks.hooks };
  } catch (e) {
    return { ok: false as const, error: e instanceof Error ? e.message : "Generation failed" };
  }
}

export async function generateScript(topic: string, audience: string, platform: string, tone: string, selectedHook: string, context?: string) {
  try {
    const script = await generateJSON<FullScript>({
      systemPrompt: `You are a professional script writer specializing in high-retention content. Write a ${platform}-optimized script.

STRUCTURE REQUIREMENTS (MUST follow in order):
1. OPEN WITH THE SELECTED HOOK — common belief + contradiction that hooks immediately
2. MAKE THEM FEEL SEEN — within the first 30 seconds, acknowledge the audience's exact pain point or struggle so they think "this is about me"
3. DELIVER NET NEW VALUE — give a non-obvious, highly tactical insight they've never heard before
4. REINFORCE WITH PROOF — brief social proof, example, or data point
5. HARD HIT WITH THE CONTRADICTION — drive home why the common belief is wrong and what actually works
6. CLOSE WITH A CTA THAT PROVOKES COMMENTS — ask a specific question or challenge that makes viewers want to type their opinion

Each section MUST include: timestamp, content, broll.
Return as JSON with fields: title (string), sections (array of {timestamp, content, broll}), cta (string).`,
      prompt: `Topic: ${topic}. Audience: ${audience}. Platform: ${platform}. Tone: ${tone}. Selected hook: "${selectedHook}".${context ? ` Additional context: ${context}` : ""}

IMPORTANT — CRITICAL RULES:
- The insight MUST be non-obvious and highly tactical
- Make the viewer feel seen and understood early
- The CTA MUST provoke comments (question, challenge, or opinion prompt)
- Every section should deliver net new value, not filler`,
      temperature: 0.7,
    });
    return { ok: true as const, data: script };
  } catch (e) {
    return { ok: false as const, error: e instanceof Error ? e.message : "Script generation failed" };
  }
}

export async function saveScript(title: string, scriptJson: FullScript) {
  try {
    const { userId } = await auth();
    if (!userId) throw new Error("Unauthorized");

    const user = await db.select().from(users).where(eq(users.clerkId, userId)).then((r) => r[0]);
    if (!user) throw new Error("User not found");

    const [project] = await db.insert(projects).values({
      userId: user.id,
      module: "script-writer",
      title,
      status: "completed",
    }).returning();

    await db.insert(contentOutputs).values({
      projectId: project.id,
      type: "script",
      contentJson: scriptJson as unknown as Record<string, unknown>,
      version: 1,
    });

    return { ok: true as const, data: project };
  } catch (e) {
    return { ok: false as const, error: e instanceof Error ? e.message : "Save failed" };
  }
}
