import { currentUser } from "@clerk/nextjs/server";
import Link from "next/link";
import { MODULES } from "@/lib/constants";
import { db } from "@/lib/drizzle";
import { users, projects, contentOutputs } from "@/db/schema";
import { eq, desc } from "drizzle-orm";

const MODULE_ICONS: Record<string, string> = {
  "script-writer": "\u2328",
  "content-ideas": "\u25C8",
  "carousel-maker": "\u25A3",
  "competitor-intel": "\u25CB",
  "video-brief": "\u25B7",
  "thumbnail-maker": "\u25A4",
  "page-setup": "\u2318",
  "growth-strategy": "\u2197",
};

const PIPELINE_FLOW = [
  { id: "content-ideas", label: "IDEAS", next: ["script-writer", "carousel-maker"] },
  { id: "competitor-intel", label: "RESEARCH", next: ["content-ideas", "growth-strategy", "page-setup", "thumbnail-maker"] },
  { id: "script-writer", label: "SCRIPTS", next: ["video-brief", "thumbnail-maker"] },
  { id: "carousel-maker", label: "CAROUSELS", next: [] },
  { id: "video-brief", label: "BRIEFS", next: ["thumbnail-maker"] },
  { id: "thumbnail-maker", label: "THUMBNAILS", next: [] },
  { id: "page-setup", label: "PROFILE", next: ["growth-strategy"] },
  { id: "growth-strategy", label: "STRATEGY", next: [] },
];

async function getRecentProjects() {
  try {
    const user = await currentUser();
    if (!user) return [];
    const localUser = await db.select().from(users).where(eq(users.clerkId, user.id)).then(r => r[0]);
    if (!localUser) return [];
    const projectRows = await db
      .select()
      .from(projects)
      .where(eq(projects.userId, localUser.id))
      .orderBy(desc(projects.createdAt))
      .limit(6);
    return projectRows;
  } catch { return []; }
}

async function getModuleStats() {
  try {
    const user = await currentUser();
    if (!user) return {};
    const localUser = await db.select().from(users).where(eq(users.clerkId, user.id)).then(r => r[0]);
    if (!localUser) return {};
    const all = await db
      .select()
      .from(projects)
      .where(eq(projects.userId, localUser.id));
    const stats: Record<string, number> = {};
    for (const p of all) {
      stats[p.module] = (stats[p.module] ?? 0) + 1;
    }
    return stats;
  } catch { return {}; }
}

export default async function DashboardPage() {
  const user = await currentUser();
  const recentProjects = await getRecentProjects();
  const moduleStats = await getModuleStats();
  const totalProjects = Object.values(moduleStats).reduce((a, b) => a + b, 0);

  return (
    <>
      <section className="ds-section space-y-6">
        <div className="flex items-center justify-between">
          <div className="p-6 rounded-xl card flex-1">
            <p className="text-[14px] text-tx-2 mb-1">
              Welcome back, <span className="text-tx-1 font-medium">{user?.firstName ?? "Creator"}</span>
            </p>
            <p className="text-[14px] text-tx-3">
              {MODULES.length} modules &middot; {totalProjects} total outputs
            </p>
          </div>
        </div>

        <div className="p-4 rounded-xl card">
          <span className="font-mono text-[10px] text-tx-3 uppercase tracking-wider block mb-3">Content Pipeline</span>
          <div className="flex items-start gap-1 overflow-x-auto pb-2">
            {PIPELINE_FLOW.map((stage, i) => (
              <div key={stage.id} className="flex items-center gap-1 flex-shrink-0">
                <Link
                  href={`/dashboard/${stage.id}`}
                  className="group flex flex-col items-center gap-1 px-3 py-2 rounded-r2 hover:bg-accent/10 transition-colors min-w-[72px]"
                >
                  <span className="text-[18px]">{MODULE_ICONS[stage.id] ?? "?"}</span>
                  <span className="font-mono text-[9px] text-tx-3 uppercase tracking-wider group-hover:text-accent transition-colors">{stage.label}</span>
                  {moduleStats[stage.id] ? (
                    <span className="font-mono text-[8px] text-ok/70">{moduleStats[stage.id]} saved</span>
                  ) : (
                    <span className="font-mono text-[8px] text-tx-4">&nbsp;</span>
                  )}
                </Link>
                {i < PIPELINE_FLOW.length - 1 && (
                  <span className="text-tx-4 text-[10px] px-1">&rarr;</span>
                )}
              </div>
            ))}
          </div>
        </div>

        {recentProjects.length > 0 && (
          <div className="p-4 rounded-xl card">
            <div className="flex items-center justify-between mb-3">
              <span className="font-mono text-[10px] text-tx-3 uppercase tracking-wider">Recent Activity</span>
              <Link href="/dashboard/projects" className="font-mono text-[9px] text-accent/60 hover:text-accent uppercase tracking-wider">
                VIEW ALL &rarr;
              </Link>
            </div>
            <div className="space-y-1">
              {recentProjects.map(p => {
                const mod = MODULES.find(m => m.id === p.module);
                return (
                  <Link
                    key={p.id}
                    href={`/dashboard/${p.module}`}
                    className="flex items-center gap-2 px-3 py-1.5 rounded-r2 hover:bg-white/[0.02] transition-colors"
                  >
                    <span className="text-[14px] w-5 text-center">{mod?.icon ?? "?"}</span>
                    <span className="text-[14px] text-tx-1 flex-1 truncate">{p.title}</span>
                    <span className="text-[12px] text-tx-3">{mod?.name ?? p.module}</span>
                    <span className="text-[12px] text-tx-4">{new Date(p.createdAt).toLocaleDateString("en-US", { month: "short", day: "numeric" })}</span>
                  </Link>
                );
              })}
            </div>
          </div>
        )}

        <div>
          <span className="font-mono text-[10px] text-tx-3 uppercase tracking-wider block mb-3">All Modules</span>
          <div className="module-grid">
            {MODULES.map((mod) => (
              <Link key={mod.id} href={`/dashboard/${mod.id}`} className="module-card">
                <div className="card-body">
                  <div className="mod-icon">{mod.icon}</div>
                  <div className="mod-name">{mod.name}</div>
                  <div className="mod-desc">{mod.desc}</div>
                  {moduleStats[mod.id] && (
                    <div className="mt-1">
                      <span className="text-[12px] text-ok/60">{moduleStats[mod.id]} outputs</span>
                    </div>
                  )}
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
