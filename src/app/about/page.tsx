import type { Metadata } from "next";
import Link from "next/link";
import { PageShell, Section } from "@/components/PageShell";

export const metadata: Metadata = {
  title: "About — Cadet Sea Report",
};

export default function AboutPage() {
  return (
    <PageShell
      title="About Cadet Sea Report"
      intro="Cadet Sea Report helps cadets and mariners learn what to expect aboard a vessel before they sail — pay, safety, training, workload, and quality of life."
    >
      <Section heading="Why this exists">
        <p>
          Cadets and new mariners often join ships with little information about pay, treatment, and
          working conditions. This platform collects anonymous, moderated reviews so the next person
          can make a more informed decision.
        </p>
      </Section>
      <Section heading="How it works">
        <p>
          Verified cadets and mariners submit structured reviews. We compute two scores: a{" "}
          <strong>Cadet Shipping Score</strong> (from cadets, midshipmen, and apprentices) and an{" "}
          <strong>Overall Mariner Score</strong> (from all reviewers). Reviews are displayed
          anonymously using only a role label.
        </p>
      </Section>
      <Section heading="Our commitments">
        <ul className="list-disc space-y-1 pl-5">
          <li>Protect reviewer anonymity and privacy</li>
          <li>Moderate every review before publishing</li>
          <li>Never let paid features influence scores or moderation</li>
          <li>Never scrape third-party data or violate terms of service</li>
        </ul>
      </Section>
      <Section heading="Contact">
        <p>
          This is an early MVP. Read our{" "}
          <Link href="/guidelines" className="text-accent underline">
            review guidelines
          </Link>
          ,{" "}
          <Link href="/privacy" className="text-accent underline">
            privacy policy
          </Link>
          , and{" "}
          <Link href="/terms" className="text-accent underline">
            terms of use
          </Link>
          .
        </p>
      </Section>
    </PageShell>
  );
}
