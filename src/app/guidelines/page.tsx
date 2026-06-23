import type { Metadata } from "next";
import { PageShell, Section } from "@/components/PageShell";

export const metadata: Metadata = {
  title: "Review guidelines — Cadet Sea Report",
};

export default function GuidelinesPage() {
  return (
    <PageShell
      title="Review guidelines"
      intro="Cadet Sea Report exists to help cadets and mariners make informed decisions. To keep reviews useful, fair, and safe, please follow these rules."
    >
      <Section heading="You may describe">
        <ul className="list-disc space-y-1 pl-5">
          <li>Pay and allowances</li>
          <li>Working conditions and workload</li>
          <li>Safety concerns and safety culture</li>
          <li>Training quality</li>
          <li>Food, berthing, and fatigue</li>
          <li>Treatment of cadets and crew</li>
          <li>Whether you would recommend the ship</li>
        </ul>
      </Section>
      <Section heading="You may not">
        <ul className="list-disc space-y-1 pl-5">
          <li>Name individual crew members</li>
          <li>Attack or harass individual people</li>
          <li>Dox people or share private personal information</li>
          <li>Accuse named people of crimes</li>
          <li>Post threats</li>
          <li>Include emails, phone numbers, home addresses, or exact room numbers</li>
          <li>Share private medical information</li>
          <li>Include exact sailing dates that could identify you or others</li>
        </ul>
      </Section>
      <Section heading="Moderation">
        <p>
          Every review is moderated before it appears publicly. We automatically flag content that
          may contain private or unsafe information, and our team reviews flagged submissions. We may
          edit a review to remove identifying or private details, mark it as needing review, or
          reject it if it breaks the rules.
        </p>
      </Section>
      <Section heading="Anonymity">
        <p>
          Reviews are displayed anonymously using a role label such as “Engine Cadet, Summer 2026.”
          We never publicly display your name, email, school, company, credential numbers, uploaded
          documents, or exact dates.
        </p>
      </Section>
    </PageShell>
  );
}
