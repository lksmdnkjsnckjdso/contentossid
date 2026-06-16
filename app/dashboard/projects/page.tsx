"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { getSavedProjects, deleteProject } from "@/lib/pipeline";
import type { SavedProject } from "@/lib/pipeline";
import { MODULES } from "@/lib/constants";

const MODULE_MAP = Object.fromEntries(MODULES.map(m => [m.id, m]));

export default function ProjectsPage() {
  const [projects, setProjects] = useState<SavedProject[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<string>("all");
  const [error, setError] = useState("");

  async function load() {
    setLoading(true);
    try {
      const data = await getSavedProjects(filter === "all" ? undefined : filter);
      setProjects(data);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Failed to load projects");
    }
    setLoading(false);
  }

  useEffect(() => { load() // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [filter]);

  async function handleDelete(id: string) {
    const result = await deleteProject(id);
    if (result.ok) {
      setProjects(prev => prev.filter(p => p.id !== id));
    } else {
      setError(result.error);
    }
  }

  return (
    <div className="max-w-4xl space-y-6 relative z-10">
      <div>
        <p className="sec-eyebrow">
          <span className="sec-eyebrow-dot" />
          System :: History
        </p>
        <h1 className="sec-title !text-[28px]">Saved Projects</h1>
        <p className="sec-desc !text-[13px]">
          Browse all your generated content across modules
        </p>
      </div>

      <div className="card">
        <div className="card-header">
          <span className="font-mono text-[10px] tracking-[0.24em] uppercase text-tx-3">PROJECTS</span>
          <span className="font-mono text-[9px] text-tx-3">|</span>
          <span className="font-mono text-[10px] tracking-[0.24em] uppercase text-amber-400/70">{projects.length} SAVED</span>
          <div className="flex-1" />
        </div>

        <div className="card-body p-4 space-y-4">
          <div className="flex gap-2 flex-wrap">
            <button
              onClick={() => setFilter("all")}
              className={`font-mono text-[10px] tracking-wider px-2 py-1 rounded-r2 border transition-colors ${
                filter === "all" ? "border-amber-400/40 text-amber-400 bg-amber-400/10" : "border-white/[0.06] text-tx-3 hover:text-tx-2"
              }`}
            >
              ALL MODULES
            </button>
            {MODULES.map(mod => (
              <button
                key={mod.id}
                onClick={() => setFilter(mod.id)}
                className={`font-mono text-[10px] tracking-wider px-2 py-1 rounded-r2 border transition-colors ${
                  filter === mod.id ? "border-amber-400/40 text-amber-400 bg-amber-400/10" : "border-white/[0.06] text-tx-3 hover:text-tx-2"
                }`}
              >
                {mod.icon} {mod.name.toUpperCase()}
              </button>
            ))}
          </div>

          {error && (
            <div className="font-mono text-[12px] text-err bg-err/10 border border-err/20 rounded-r3 p-2">
              [ERROR] {error}
              <button onClick={() => setError("")} className="ml-2 text-err/60 underline">dismiss</button>
            </div>
          )}

          {loading ? (
            <div className="flex items-center gap-2 py-8 justify-center">
              <span className="w-2 h-2 rounded-full bg-amber-400 animate-pulse" />
              <span className="w-2 h-2 rounded-full bg-amber-400 animate-pulse" style={{ animationDelay: "0.15s" }} />
              <span className="w-2 h-2 rounded-full bg-amber-400 animate-pulse" style={{ animationDelay: "0.3s" }} />
              <span className="font-mono text-[11px] text-tx-3 ml-2">LOADING PROJECTS</span>
            </div>
          ) : projects.length === 0 ? (
            <div className="text-center py-8">
              <p className="font-mono text-[13px] text-tx-3">No saved projects yet</p>
              <p className="font-mono text-[11px] text-tx-3 mt-1">
                Generate content in any module and click save to see it here
              </p>
            </div>
          ) : (
            <div className="space-y-1">
              {projects.map((p, i) => {
                const mod = MODULE_MAP[p.module];
                return (
                  <div
                    key={p.id}
                    className="flex items-center gap-3 px-3 py-2 rounded-r2 hover:bg-white/[0.02] transition-colors group"
                  >
                    <span className="font-mono text-[12px] flex-shrink-0 w-6 text-center">
                      {mod?.icon ?? "?"}
                    </span>
                    <div className="flex-1 min-w-0">
                      <Link
                        href={`/dashboard/${p.module}`}
                        className="font-mono text-[12px] text-tx-1 hover:text-amber-400 transition-colors"
                      >
                        {p.title}
                      </Link>
                      <div className="flex items-center gap-2 mt-0.5">
                        <span className="font-mono text-[9px] text-amber-400/60 uppercase tracking-wider">
                          {mod?.name ?? p.module}
                        </span>
                        <span className="text-tx-3 text-[8px]">|</span>
                        <span className="font-mono text-[9px] text-tx-3">
                          {new Date(p.createdAt).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" })}
                        </span>
                        <span className={`font-mono text-[9px] px-1 py-0.5 rounded-r2 ${
                          p.status === "completed" ? "text-ok bg-ok/10" : "text-tx-3 bg-white/[0.03]"
                        }`}>
                          {p.status}
                        </span>
                      </div>
                    </div>
                    <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                      <Link
                        href={`/dashboard/${p.module}`}
                        className="font-mono text-[9px] text-tx-3 hover:text-amber-400 px-1.5 py-0.5"
                      >
                        OPEN
                      </Link>
                      <button
                        onClick={() => handleDelete(p.id)}
                        className="font-mono text-[9px] text-err/60 hover:text-err px-1.5 py-0.5"
                      >
                        DEL
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        <div className="card-footer">
          <span className="font-mono text-[10px] tracking-[0.2em] uppercase text-tx-3">BROWSER</span>
          <span className="font-mono text-[10px] tracking-[0.2em] uppercase text-tx-3">
            {loading ? "LOADING" : `${projects.length} ITEMS`}
          </span>
        </div>
      </div>
    </div>
  );
}
