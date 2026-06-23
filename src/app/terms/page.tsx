import type { Metadata } from "next";
import { PageShell, Section } from "@/components/PageShell";

export const metadata: Metadata = {
  title: "Terms of use — Cadet Sea Report",
};

export default function TermsPage() {
  return (
    <PageShell
      title="Terms of use"
      intro="By using Cadet Sea Report you agree to these terms. This is a plain-language summary and not formal legal advice."
    >
      <Section heading="Acceptable use">
        <p>
          You agree to follow our review guidelines, to submit honest accounts of your own
          experience, and not to post content that names or attacks individuals, contains private
          information, threats, or unlawful accusations.
        </p>
      </Section>
      <Section heading="No independent verification of claims">
        <p>
          Reviews represent individual user experiences. Cadet Sea Report moderates for privacy,
          safety, and rule compliance, but does not independently verify every claim. Information on
          this site is provided “as is” without warranties of accuracy.
        </p>
      </Section>
      <Section heading="Vessel data">
        <p>
          Vessel information in this version is illustrative mock data. We do not scrape third-party
          websites or violate any provider’s terms of service. A licensed vessel-data provider may be
          integrated in a future version.
        </p>
      </Section>
      <Section heading="Content and moderation">
        <p>
          We may edit, withhold, or remove any content that violates these terms or our guidelines.
          We may suspend accounts that abuse the platform.
        </p>
      </Section>
      <Section heading="Paid features">
        <p>Paid features do not influence review scores or moderation outcomes.</p>
      </Section>
    </PageShell>
  );
}
