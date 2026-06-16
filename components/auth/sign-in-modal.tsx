"use client";

import Link from "next/link";
import { useAuth } from "@clerk/nextjs";
import { useCallback, useRef, useEffect } from "react";

interface SignInModalProps {
  open: boolean;
  onClose: () => void;
  context?: string;
}

export function SignInModal({ open, onClose, context }: SignInModalProps) {
  const { isSignedIn } = useAuth();
  const hasAutoClosed = useRef(false);

  useEffect(() => {
    if (isSignedIn && open && !hasAutoClosed.current) {
      hasAutoClosed.current = true;
      onClose();
    }
    if (!open) hasAutoClosed.current = false;
  }, [isSignedIn, open, onClose]);

  if (!open) return null;

  const returnUrl = typeof window !== "undefined" ? window.location.pathname : "/dashboard";

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 sm:p-6">
      <div className="absolute inset-0 bg-black/70 backdrop-blur-sm" onClick={onClose} />

      <div className="relative z-10 w-full max-w-[420px]">
        <div className="card p-8">
          <div className="text-center mb-8">
            <div className="w-12 h-12 rounded-xl bg-accent flex items-center justify-center mx-auto mb-4">
              <span className="text-[20px] font-bold text-accent-on">C</span>
            </div>
            <h2 className="text-[15px] text-tx-2 mb-2">
              Sign in to {context || "continue"}
            </h2>
          </div>

          <Link
            href={`/sign-in?redirect_url=${encodeURIComponent(returnUrl)}`}
            className="btn btn-primary w-full justify-center btn-md"
          >
            Sign in
          </Link>

          <div className="text-center mt-6">
            <p className="text-[13px] text-tx-3">
              No account?{" "}
              <Link href="/sign-up" className="text-accent hover:text-accent-hover transition-colors">
                Get started
              </Link>
            </p>
          </div>
        </div>

        <button
          onClick={onClose}
          className="absolute top-3 right-3 z-20 text-[12px] text-tx-4 hover:text-tx-2 transition-colors"
        >
          Esc
        </button>
      </div>
    </div>
  );
}
