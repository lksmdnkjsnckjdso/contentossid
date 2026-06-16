"use client";

import Link from "next/link";
import { PIPELINE_CONNECTIONS } from "@/lib/pipeline";
import type { PipelineLink } from "@/lib/pipeline";

export function PipelineNav({ sourceModule, sourceData, compact }: {
  sourceModule: string;
  sourceData?: Record<string, string>;
  compact?: boolean;
}) {
  const links = PIPELINE_CONNECTIONS[sourceModule] ?? [];
  if (links.length === 0) return null;

  const searchParams = sourceData
    ? `?${new URLSearchParams(sourceData).toString()}`
    : "";

  if (compact) {
    return (
      <div className="flex flex-wrap gap-1">
        {links.map((link) => (
          <Link
            key={link.moduleId}
            href={`/dashboard/${link.moduleId}${searchParams}`}
            className="font-mono text-[10px] text-accent/70 hover:text-accent bg-accent/5 hover:bg-accent/10 px-2 py-1 rounded-r2 transition-colors"
          >
            {link.icon} {link.label} &rarr;
          </Link>
        ))}
      </div>
    );
  }

  return (
    <div className="pt-3 border-t border-white/[0.04]">
      <span className="font-mono text-[9px] text-tx-3 uppercase tracking-wider block mb-2">USE IN</span>
      <div className="flex flex-wrap gap-2">
        {links.map((link) => (
          <Link
            key={link.moduleId}
            href={`/dashboard/${link.moduleId}${searchParams}`}
            className="btn text-[11px] hover:bg-accent/10 hover:border-accent/30"
          >
            {link.icon} {link.label}
          </Link>
        ))}
      </div>
    </div>
  );
}

export function getPipelineQueryParams(sourceData: Record<string, string>): string {
  return `?${new URLSearchParams(sourceData).toString()}`;
}
