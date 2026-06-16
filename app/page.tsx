import Link from "next/link";
import { auth } from "@clerk/nextjs/server";
import { APP_NAME, APP_TAGLINE, APP_DESC, MODULES } from "@/lib/constants";

export default async function Home() {
  const { userId } = await auth();

  return (
    <>
      <nav className="fixed top-0 left-0 right-0 z-50 h-[56px] flex items-center justify-between px-6 border-b border-bd-2 bg-bg-void/80 backdrop-blur-xl">
        <div className="flex items-center gap-8">
          <Link href="/" className="text-[18px] font-display font-semibold tracking-tight text-tx-1">
            ContentOS
          </Link>
          <span className="text-[12px] text-tx-4 hidden sm:block">
            AI content operating system
          </span>
        </div>
        <div className="flex items-center gap-4">
          {userId ? (
            <Link href="/dashboard" className="btn btn-primary btn-sm">
              Dashboard
            </Link>
          ) : (
            <div className="flex items-center gap-3">
              <Link href="/sign-in" className="btn btn-ghost btn-sm">
                Log in
              </Link>
              <Link href="/sign-up" className="btn btn-primary btn-sm">
                Get started
              </Link>
            </div>
          )}
        </div>
      </nav>

      <main className="wrapper pt-[56px]">
        <section className="pt-24 pb-16 md:pt-32 md:pb-20">
          <div className="max-w-3xl">
            <div className="sec-eyebrow mb-4">AI-Powered Content Creation</div>
            <h1 className="font-display text-[56px] md:text-[80px] font-semibold text-tx-1 leading-[1.05] tracking-[-3px] mb-6">
              {APP_NAME}
              <br />
              <span className="text-tx-2">{APP_TAGLINE}</span>
            </h1>
            <p className="text-[18px] text-tx-2 leading-relaxed max-w-xl mb-8">
              {APP_DESC}
            </p>
            <div className="flex flex-wrap items-center gap-4 mb-12">
              {userId ? (
                <Link href="/dashboard" className="btn btn-primary btn-lg">
                  Open dashboard
                  <span className="btn-icon-right">&rarr;</span>
                </Link>
              ) : (
                <>
                  <Link href="/sign-up" className="btn btn-primary btn-lg">
                    Get started free
                    <span className="btn-icon-right">&rarr;</span>
                  </Link>
                  <Link href="/sign-in" className="btn btn-secondary btn-lg">
                    Log in
                  </Link>
                </>
              )}
            </div>
            <div className="flex flex-wrap gap-3">
              {MODULES.slice(0, 4).map((mod) => (
                <span key={mod.id} className="badge badge-ghost">
                  {mod.icon} {mod.name}
                </span>
              ))}
              <span className="badge badge-ghost">+{MODULES.length - 4} more</span>
            </div>
          </div>
        </section>

        <section className="pb-20">
          <div className="text-center mb-12">
            <div className="sec-eyebrow">Everything you need</div>
            <h2 className="sec-title text-[32px] md:text-[40px]">All the tools to grow your audience</h2>
            <p className="sec-desc mx-auto text-center mt-3">
              Scripts, carousels, thumbnails, competitor analysis, and growth strategy — powered by AI.
            </p>
          </div>

          <div className="module-grid">
            {MODULES.map((mod) => (
              <Link key={mod.id} href={`/dashboard/${mod.id}`} className="module-card">
                <div className="card-body">
                  <div className="mod-icon">{mod.icon}</div>
                  <div className="mod-name">{mod.name}</div>
                  <div className="mod-desc">{mod.desc}</div>
                </div>
              </Link>
            ))}
          </div>
        </section>

        <section className="pb-24 text-center">
          <div className="max-w-xl mx-auto p-10 md:p-14 card">
            <h2 className="font-display text-[28px] md:text-[32px] font-semibold text-tx-1 mb-4 tracking-[-0.6px]">
              Ready to create?
            </h2>
            <p className="text-[16px] text-tx-2 mb-8 max-w-md mx-auto">
              Your first script is 60 seconds away. No credit card required.
            </p>
            {userId ? (
              <Link href="/dashboard" className="btn btn-primary btn-lg">
                Open dashboard
                <span className="btn-icon-right">&rarr;</span>
              </Link>
            ) : (
              <Link href="/sign-up" className="btn btn-primary btn-lg">
                Get started free
                <span className="btn-icon-right">&rarr;</span>
              </Link>
            )}
          </div>
        </section>
      </main>

      <footer className="border-t border-bd-2 py-6">
        <div className="wrapper flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-6">
            <span className="text-[12px] text-tx-4">&copy; 2026 ContentOS</span>
            <span className="text-[12px] text-tx-4 hidden sm:block">Built for creators</span>
          </div>
          <div className="flex items-center gap-6">
            <span className="text-[12px] text-tx-4">Privacy</span>
            <span className="text-[12px] text-tx-4">Terms</span>
          </div>
        </div>
      </footer>
    </>
  );
}
