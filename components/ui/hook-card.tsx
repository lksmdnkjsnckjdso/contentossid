"use client";

import { cn } from "@/lib/utils";

interface Hook {
  id: string;
  hook_text: string;
  framework: string;
}

interface HookCardProps {
  hook: Hook;
  index: number;
  selected?: boolean;
  onSelect?: (id: string) => void;
}

function HookCard({ hook, index, selected, onSelect }: HookCardProps) {
  return (
    <div
      className={cn(
        "hook-card",
        selected && "!bg-accent/10",
      )}
      onClick={() => onSelect?.(hook.id)}
      role="button"
      tabIndex={0}
      onKeyDown={(e) => {
        if (e.key === "Enter" && onSelect) onSelect(hook.id);
      }}
    >
      <div className="card-body">
        <div className="hook-card-header">
          <span className="hook-type">{hook.framework}</span>
          {selected && (
            <span className="text-accent">
              <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
                <circle cx="8" cy="8" r="7" stroke="currentColor" strokeWidth="1.5" />
                <path d="M5 8l2 2 4-4" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </span>
          )}
        </div>
        <p className="hook-text">{hook.hook_text}</p>
      </div>
    </div>
  );
}

function HookGrid({ children, className }: { children: React.ReactNode; className?: string }) {
  return <div className={cn("hook-grid sm:grid-cols-2", className)}>{children}</div>;
}

export { HookCard, HookGrid };
export type { Hook };
