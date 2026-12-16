import { Link } from "react-router-dom";
import SEO from "../components/SEO";
import LegalLayout, { H2, PrivacyEmail } from "../legal/LegalLayout";

// Public page for "how do I delete my account" (Google Play asks for a web link that works without the app).
export default function DeleteAccountPage() {
  return (
    <>
      <SEO title="Delete your yAtIverse account" description="How to delete your yAtIverse account, what is deleted, and how long you can change your mind." path="/delete-account" />
      <LegalLayout title="Delete your yAtIverse account" intro="You can delete your account in the app or on the website, or ask us by email.">
        <H2 id="how">How to delete</H2>
        <ul className="list-disc space-y-2 pl-5 marker:text-[#21200b]/40">
          <li><strong>In the app:</strong> open <strong>Account → Delete account</strong>.</li>
          <li><strong>On the web:</strong> <Link className="underline" to="/login">sign in to the dashboard</Link> and choose <strong>Delete account</strong>.</li>
          <li><strong>By email:</strong> write to <PrivacyEmail /> from the address you signed up with and ask us to delete your account.</li>
        </ul>
        <p>
          <strong>Before you delete:</strong> if you use a Thread, unpair it in the app first (Thread tab → … → Unpair Thread).
          Otherwise it stays locked to your email and can't be paired with another account.
        </p>
        <H2 id="what">What is deleted</H2>
        <p>
          We delete your account, recordings, transcripts, notes, Spark conversations and connected-app data. Deleting your account
          also cancels your plan. We may keep billing records for as long as tax law requires.
        </p>
        <H2 id="restore">Changing your mind</H2>
        <p>
          Your account is paused as soon as you ask. You can restore it within 14 days by signing in; after that it is permanently
          deleted. If you choose “Delete now” in the app, deletion is permanent and cannot be undone.
        </p>
        <p>See our <Link className="underline" to="/privacy-policy">Privacy Policy</Link> for how we handle your information.</p>
      </LegalLayout>
    </>
  );
}
