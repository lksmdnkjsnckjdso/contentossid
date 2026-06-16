"use client";

import dynamic from "next/dynamic";

const PostHogProvider = dynamic(() => import("@/components/posthog-provider").then((m) => m.PostHogProvider), { ssr: false });

export function PostHogProviderClient({ children }: { children: React.ReactNode }) {
  return <PostHogProvider>{children}</PostHogProvider>;
}
