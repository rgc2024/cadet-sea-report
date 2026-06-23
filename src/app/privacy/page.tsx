import type { Metadata } from "next";
import { PageShell, Section } from "@/components/PageShell";

export const metadata: Metadata = {
  title: "Privacy policy — Cadet Sea Report",
};

export default function PrivacyPage() {
  return (
    <PageShell
      title="Privacy policy"
      intro="This summary explains how Cadet Sea Report handles your information. It is written in plain language and is not a substitute for formal legal advice."
    >
      <Section heading="What we never show publicly">
        <ul className="list-disc space-y-1 pl-5">
          <li>Your name or email address</li>
          <li>Your school or company name</li>
          <li>Credential numbers, MMC numbers, or Mariner Reference Numbers</li>
          <li>Uploaded verification documents</li>
          <li>Exact sailing dates</li>
          <li>Private admin notes</li>
        </ul>
      </Section>
      <Section heading="Verification data">
        <p>
          We collect verification information only to confirm you are a real cadet or mariner. We do
          not store raw credential numbers when it can be avoided — instead we store a hashed value
          and a redacted value (for example, only the last four digits). Uploaded documents, when
          supported, are stored securely and accessible to admins only.
        </p>
      </Section>
      <Section heading="Public reviews">
        <p>
          Reviews you submit are shown anonymously using a role label such as “Deck Cadet, Spring
          2025.” We moderate reviews for privacy and safety before publishing them.
        </p>
      </Section>
      <Section heading="Your choices">
        <p>
          You can request that your account and associated data be removed. Contact us through the
          channels listed on the About page.
        </p>
      </Section>
    </PageShell>
  );
}
