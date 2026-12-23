import SEO from "../components/SEO";
import LegalLayout from "../legal/LegalLayout";
import { FLAGS } from "../lib/catalog";
import TermsBody, { TERMS_TOC } from "../legal/termsText";

// Terms of Service, version 2026-12-22 (the review draft of 10 Dec 2026 with later changes; the text is in src/legal/termsText.jsx).
// Shown with a review banner and noindex until VITE_POLICY_APPROVED is set. Keep the version string below in step with the text:
// the checkout, the app and the API record which version a person accepted.
export const TERMS_VERSION = "2026-12-22";
export const TERMS_EFFECTIVE = "December 22, 2026";

export default function Terms() {
  return (
    <>
      <SEO title="Terms of Service" description="Devices, conversations, AI and connected work. Clear terms for every part of your yAtIverse experience." path="/terms" noindex={!FLAGS.policyApproved} />
      <LegalLayout
        title="Terms of Service"
        updated={TERMS_EFFECTIVE}
        intro="These terms explain how yAtIverse’s devices, AI features, connected accounts and subscriptions work together, and the responsibilities and protections that apply to each."
        toc={TERMS_TOC}
      >
        {!FLAGS.policyApproved && (
          <p className="rounded-2xl bg-[#ffd900]/40 p-4 text-sm font-medium">
            Review draft, not yet effective. These terms are with the business and counsel for final review. Your existing accepted order terms continue to apply.
          </p>
        )}
        <p className="text-sm opacity-70">Yati Solutions LLC, doing business as yAtIverse · Version {TERMS_VERSION} · Effective {TERMS_EFFECTIVE}</p>
        <TermsBody />
      </LegalLayout>
    </>
  );
}
