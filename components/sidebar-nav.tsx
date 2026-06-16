"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";
import { MODULES } from "@/lib/constants";

const iconMap: Record<string, string> = {
  "script-writer": "\u2328",
  "content-ideas": "\u25C8",
  "carousel-maker": "\u25A3",
  "competitor-intel": "\u25CB",
  "video-brief": "\u25B7",
  "thumbnail-maker": "\u25A4",
  "page-setup": "\u2318",
  "growth-strategy": "\u2197",
};

const utilityLinks = [
  { id: "brand-kit", name: "Brand Kit", icon: "\u2728" },
  { id: "projects", name: "All Projects", icon: "\u2630" },
  { id: "settings", name: "Settings", icon: "\u2699" },
];

export function SidebarNav({ onNav }: { onNav?: () => void }) {
  const pathname = usePathname();

  return (
    <nav className="flex-1 p-2 space-y-0.5 overflow-y-auto">
      <div className="px-3 py-2 text-[11px] text-tx-3 font-medium border-b border-white/[0.03] mb-2">
        Modules
      </div>

      {MODULES.map((mod) => {
        const icon = iconMap[mod.id] || "\u2328";
        const isActive = pathname === `/dashboard/${mod.id}` ||
          pathname.startsWith(`/dashboard/${mod.id}/`);

        return (
          <Link
            key={mod.id}
            href={`/dashboard/${mod.id}`}
            onClick={onNav}
            className={cn(
              "sidebar-link",
              isActive && "active",
            )}
          >
            <span className="w-[18px] text-center text-[14px] flex-shrink-0">{icon}</span>
            <span className="truncate">{mod.name}</span>
          </Link>
        );
      })}

      <div className="h-px bg-white/[0.03] my-3" />

      <div className="px-3 py-2 text-[11px] text-tx-3 font-medium border-b border-white/[0.03] mb-2">
        System
      </div>

      {utilityLinks.map((link) => {
        const isActive = pathname === `/dashboard/${link.id}`;

        return (
          <Link
            key={link.id}
            href={`/dashboard/${link.id}`}
            onClick={onNav}
            className={cn(
              "sidebar-link",
              isActive && "active",
            )}
          >
            <span className="w-[18px] text-center text-[14px] flex-shrink-0">{link.icon}</span>
            <span className="truncate">{link.name}</span>
          </Link>
        );
      })}
    </nav>
  );
}
