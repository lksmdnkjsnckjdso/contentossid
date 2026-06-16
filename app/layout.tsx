import type { Metadata } from "next";
import { Inter, JetBrains_Mono } from "next/font/google";
import { ClerkProvider } from "@clerk/nextjs";
import { PostHogProvider } from "@/components/posthog-provider";
import { HideLoader } from "@/components/hide-loader";
import "@/styles/globals.css";

const inter = Inter({
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  variable: "--font-display",
  display: "swap",
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ["latin"],
  weight: ["400", "500"],
  variable: "--font-mono",
  display: "swap",
});

export const metadata: Metadata = {
  title: "ContentOS — AI Content Operating System",
  description: "The all-in-one AI-powered content operating system for creators, agencies, and personal brands.",
  icons: {
    icon: [
      { url: "/favicon.ico", type: "image/x-icon" },
      { url: "/favicon.svg", type: "image/svg+xml" },
      { url: "/favicon-32x32.png", type: "image/png", sizes: "32x32" },
    ],
    shortcut: "/favicon.ico",
    apple: [
      { url: "/apple-touch-icon.svg", type: "image/svg+xml" },
    ],
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className={`${inter.variable} ${jetbrainsMono.variable}`}>
      <head>
        <link rel="shortcut icon" href="/favicon.ico" type="image/x-icon" />
        <style>{`
          #instant-loader {
            position: fixed; inset: 0; z-index: 99999;
            background: #010102;
            display: flex; flex-direction: column;
            align-items: center; justify-content: center;
            pointer-events: none;
          }
          #instant-loader.hidden { opacity: 0; transition: opacity 0.3s; }
          #instant-loader .il-text { font-size: 28px; letter-spacing: -0.6px; font-weight: 600; color: #f7f8f8; font-family: Inter, sans-serif; }
          #instant-loader .il-sub { font-size: 12px; color: #62666d; margin-top: 8px; }
        `}</style>
      </head>
      <body className="antialiased">
        <ClerkProvider
          appearance={{
            baseTheme: undefined,
            elements: {
              rootBox: "w-full",
              card: "bg-surface border border-bd-2 shadow-none",
              headerTitle: "font-display text-tx-1",
              headerSubtitle: "text-tx-2",
              socialButtonsBlockButton:
                "bg-surface-raised border border-bd-2 text-tx-1 hover:bg-surface-hover",
              formFieldLabel: "text-tx-2",
              formFieldInput:
                "bg-surface border border-bd-2 text-tx-1 rounded-r4",
              footerActionLink: "text-tx-1 hover:text-tx-1",
              primaryButton: "bg-accent text-accent-on hover:opacity-90",
            },
          }}
        >
          <div id="instant-loader">
            <div className="il-text">ContentOS</div>
            <div className="il-sub">Loading</div>
          </div>
          <HideLoader />
          <PostHogProvider>{children}</PostHogProvider>
        </ClerkProvider>
      </body>
    </html>
  );
}
