import { SignUp } from "@clerk/nextjs";
import Link from "next/link";

export default function SignUpPage() {
  return (
    <div className="min-h-screen bg-bg-void flex flex-col items-center justify-center p-6 relative overflow-hidden">
      <div className="w-full max-w-[420px] relative z-10">
        <div className="text-center mb-8">
          <div className="w-12 h-12 rounded-xl bg-accent flex items-center justify-center mx-auto mb-4">
            <span className="text-[20px] font-bold text-accent-on">C</span>
          </div>
          <h1 className="font-display text-[22px] font-semibold text-tx-1 tracking-[-0.6px]">Create your account</h1>
          <p className="text-[14px] text-tx-3 mt-1">Start creating in 60 seconds</p>
        </div>

        <div className="card p-7">
          <SignUp
            path="/sign-up"
            routing="path"
            signInUrl="/sign-in"
            forceRedirectUrl="/dashboard"
            appearance={{
              elements: {
                header: "hidden",
                headerTitle: "hidden",
                headerSubtitle: "hidden",
                card: "bg-transparent shadow-none",
                main: "p-0",
                rootBox: "w-full",
                formHeader: "hidden",
                formHeaderTitle: "hidden",
                formHeaderSubtitle: "hidden",
                socialButtons: "flex flex-col gap-2",
                socialButtonsBlockButton: "bg-surface border border-bd-2 text-tx-2 hover:bg-surface-raised hover:border-bd-3 hover:text-tx-1 text-[13px] font-body h-[40px] rounded-lg transition-all duration-200",
                socialButtonsProviderIcon: "w-[18px] h-[18px]",
                socialButtonsProviderText: "text-tx-2 text-[13px] font-body",
                dividerRow: "my-5",
                dividerLine: "bg-bd-2",
                dividerText: "text-tx-4 text-[11px] font-body bg-transparent px-3",
                formFieldRow: "mb-4",
                formFieldLabel: "text-tx-3 text-[11px] font-medium font-body mb-1 uppercase tracking-wider",
                formFieldInput: "bg-surface border border-bd-2 text-tx-1 text-[14px] font-body rounded-lg h-[42px] px-3 transition-all duration-200 focus:border-accent/30 focus:shadow-[0_0_0_3px_rgba(94,106,210,0.06)]",
                formFieldInputShowPasswordButton: "text-tx-3 hover:text-tx-2",
                formFieldError: "text-err text-[12px] mt-1",
                formButtonPrimary: "bg-accent text-accent-on font-body text-[14px] font-medium h-[42px] rounded-lg transition-all duration-200 hover:bg-accent-hover",
                footerAction: "hidden",
                footerActionText: "hidden",
                footerActionLink: "hidden",
                footer: "hidden",
                identityPreview: "bg-surface border border-bd-2 rounded-lg p-3",
                identityPreviewText: "text-tx-2 text-[13px] font-body",
                identityPreviewEditButton: "text-accent hover:text-accent-hover text-[12px] font-body transition-colors",
                skipAction: "hidden",
                alternativeMethods: "hidden",
                backLink: "hidden",
                developmentBadge: "hidden",
                alert: "bg-surface border border-err/20 text-err text-[12px] font-body rounded-lg p-3",
                alertText: "text-err text-[12px] font-body",
                alertIcon: "hidden",
                formFieldSuccess: "hidden",
                formFieldWarning: "hidden",
                profileSection: "hidden",
                profileSectionTitle: "hidden",
                profileSectionPrimaryButton: "hidden",
                userButton: "hidden",
                userPreview: "hidden",
                userPreviewMainIdentifier: "hidden",
                userPreviewSecondaryIdentifier: "hidden",
                navbar: "hidden",
                scrollBox: "shadow-none",
                pageScrollBox: "shadow-none",
              },
            }}
          />
        </div>

        <div className="text-center mt-6">
          <p className="text-[13px] text-tx-3">
            Already have an account?{" "}
            <Link href="/sign-in" className="text-accent hover:text-accent-hover transition-colors font-medium">
              Sign in
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
