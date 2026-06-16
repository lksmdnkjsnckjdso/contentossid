"use client";

import { useEffect, useState, useRef } from "react";

export function PostHogProvider({ children }: { children: React.ReactNode }) {
  const [mounted, setMounted] = useState(false);
  const ProviderRef = useRef<any>(null);
  const posthogRef = useRef<any>(null);

  useEffect(() => {
    async function init() {
      const [posthogMod, phProviderMod] = await Promise.all([
        import("posthog-js"),
        import("posthog-js/react"),
      ]);
      const ph = posthogMod.default;
      const PHProvider = phProviderMod.PostHogProvider;
      ProviderRef.current = PHProvider;
      if (process.env.NEXT_PUBLIC_POSTHOG_KEY) {
        ph.init(process.env.NEXT_PUBLIC_POSTHOG_KEY, {
          api_host: process.env.NEXT_PUBLIC_POSTHOG_HOST || "https://us.i.posthog.com",
          person_profiles: "identified_only",
          loaded: function (p: any) {
            if (process.env.NODE_ENV !== "production") p.opt_out_capturing();
          },
        });
      }
      posthogRef.current = ph;
      setMounted(true);
    }
    init();
  }, []);

  if (!mounted || !ProviderRef.current) return <>{children}</>;

  const P = ProviderRef.current;
  return <P client={posthogRef.current}>{children}</P>;
}
