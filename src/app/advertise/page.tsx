import type { Metadata } from "next";
import { PageShell, Section } from "@/components/PageShell";
import { MonetizationSlot } from "@/components/MonetizationSlot";

export const metadata: Metadata = {
  title: "Advertise & partnerships — Cadet Sea Report",
};

export default function AdvertisePage() {
  return (
    <PageShell
      title="Advertise & partnerships"
      intro="Cadet Sea Report plans to keep core reviews free for cadets and mariners. The features below are placeholders for future, clearly-labeled monetization."
    >
      <Section heading="Planned options">
        <ul className="list-disc space-y-1 pl-5">
          <li>Sponsored recruiting / job placement slots (clearly labeled)</li>
          <li>Maritime training and academy promotions</li>
          <li>Claimed company profiles with analytics</li>
          <li>Non-intrusive display sponsorships</li>
        </ul>
      </Section>
      <Section heading="Our promise">
        <p>
          Paid placements will always be labeled and will <strong>never</strong> influence review
          scores, rankings, or moderation outcomes. Reviews stay independent.
        </p>
      </Section>
      <Section heading="Example placements">
        <div className="grid gap-4 sm:grid-cols-2">
          <MonetizationSlot label="Sponsored job placement (example)" />
          <MonetizationSlot label="Training partner (example)" />
        </div>
      </Section>
      <Section heading="Interested?">
        <p>
          Partnership and advertising inquiries are not yet open. This page will be updated when they
          are.
        </p>
      </Section>
    </PageShell>
  );
}
