"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { UserButton, useAuth, useUser } from "@clerk/nextjs";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";
import { SidebarNav } from "@/components/sidebar-nav";
import { MODULES } from "@/lib/constants";
import { getProfile } from "@/lib/actions";

const moduleNames: Record<string, string> = {};
for (const m of MODULES) {
  moduleNames[m.id] = m.name;
}

export function DashboardShell({ children }: { children: React.ReactNode }) {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [username, setUsername] = useState("");
  const pathname = usePathname();
  const { isSignedIn } = useAuth();
  const { user } = useUser();

  useEffect(() => {
    const il = document.getElementById("instant-loader");
    if (il) il.classList.add("hidden");
  }, []);

  useEffect(() => {
    if (!isSignedIn) return;
    getProfile().then((data) => {
      if (data?.profile?.username) setUsername(data.profile.username);
    });
  }, [isSignedIn]);

  const activeModule = Object.keys(moduleNames).find(
    (id) => pathname === `/dashboard/${id}` || pathname.startsWith(`/dashboard/${id}/`),
  );
  const breadcrumb = activeModule ? moduleNames[activeModule] : "Dashboard";

  return (
    <div className="flex h-screen overflow-hidden bg-bg-void">
      {sidebarOpen && (
        <div
          className="fixed inset-0 z-30 bg-black/60 backdrop-blur-sm md:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      <aside
        className={cn(
          "sidebar-glass w-[240px] flex-shrink-0 flex flex-col transition-transform duration-300 z-40",
          "md:static md:translate-x-0",
          "fixed inset-y-0 left-0",
          sidebarOpen ? "translate-x-0" : "-translate-x-full",
        )}
      >
        <div className="px-4 h-[56px] flex items-center flex-shrink-0 border-b border-bd-2">
          <Link href="/dashboard" className="flex items-center gap-2.5 group cursor-pointer">
            <div className="w-8 h-8 rounded-lg bg-accent flex items-center justify-center font-display text-[15px] font-bold text-accent-on">
              C
            </div>
            <span className="font-display text-[16px] font-semibold text-tx-1 tracking-[-0.4px]">ContentOS</span>
          </Link>
        </div>

        <SidebarNav onNav={() => setSidebarOpen(false)} />

        <div className="p-3 border-t border-bd-2 flex items-center gap-3 flex-shrink-0">
          {isSignedIn ? (
            <>
              <div className="[&_.cl-userButtonBox]:w-7 [&_.cl-userButtonBox]:h-7 [&_.cl-avatarBox]:w-7 [&_.cl-avatarBox]:h-7 flex-shrink-0">
                <UserButton />
              </div>
              <div className="min-w-0 flex-1">
                <div className="text-[14px] text-tx-1 font-medium truncate leading-tight">
                  {username || user?.firstName || "Creator"}
                </div>
                <div className="text-[12px] text-tx-4 truncate">
                  {user?.emailAddresses[0]?.emailAddress || "creator"}
                </div>
              </div>
              <Link
                href="/dashboard/settings"
                className="text-[12px] text-tx-3 hover:text-tx-1 flex-shrink-0 transition-colors"
              >
                Settings
              </Link>
            </>
          ) : (
            <Link
              href="/sign-in"
              className="btn btn-secondary btn-sm w-full justify-center"
            >
              Sign in
            </Link>
          )}
        </div>
      </aside>

      <div className="flex-1 flex flex-col min-w-0 relative z-10">
        <header className="h-[56px] flex-shrink-0 border-b border-bd-2 bg-bg-void/60 backdrop-blur-xl flex items-center justify-between px-4 md:px-6">
          <div className="flex items-center gap-3 min-w-0">
            <button
              className="w-8 h-8 flex items-center justify-center rounded-lg text-tx-2 hover:bg-white/[0.03] hover:text-tx-1 transition-all md:hidden flex-shrink-0"
              onClick={() => setSidebarOpen(true)}
            >
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" className="w-[18px] h-[18px]">
                <path d="M4 6h16M4 12h16M4 18h16" />
              </svg>
            </button>
            <span className="text-[14px] text-tx-1 font-medium truncate">
              {breadcrumb}
            </span>
          </div>
          <div className="flex items-center gap-3 flex-shrink-0">
            <span className="flex items-center gap-1.5 text-[12px] text-accent/70 border border-bd-accent bg-accent/05 px-2.5 h-[24px] rounded-md">
              <span className="w-1.5 h-1.5 rounded-full bg-accent" />
              AI Ready
            </span>
          </div>
        </header>

        <main className="flex-1 overflow-y-auto p-4 md:p-6">
          <div className="wrapper">{children}</div>
        </main>
      </div>
    </div>
  );
}
