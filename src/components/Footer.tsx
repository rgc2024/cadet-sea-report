import Link from "next/link";

const COLUMNS: { title: string; links: { href: string; label: string }[] }[] = [
  {
    title: "Explore",
    links: [
      { href: "/ships", label: "Search vessels" },
      { href: "/companies", label: "Companies" },
      { href: "/review/new", label: "Write a review" },
    ],
  },
  {
    title: "Trust & rules",
    links: [
      { href: "/guidelines", label: "Review guidelines" },
      { href: "/privacy", label: "Privacy policy" },
      { href: "/terms", label: "Terms of use" },
    ],
  },
  {
    title: "More",
    links: [
      { href: "/about", label: "About" },
      { href: "/advertise", label: "Advertise / Partner" },
      { href: "/verify", label: "Get verified" },
    ],
  },
];

export function Footer() {
  return (
    <footer className="mt-16 border-t border-[var(--border)] bg-white">
      <div className="mx-auto grid max-w-6xl grid-cols-2 gap-8 px-4 py-10 sm:grid-cols-4">
        <div className="col-span-2 sm:col-span-1">
          <div className="flex items-center gap-2 font-semibold text-navy">
            <span aria-hidden className="text-accent">⚓</span> Cadet Sea Report
          </div>
          <p className="mt-2 text-sm text-slate-600">
            Anonymous, moderated maritime ship reviews by cadets and mariners.
          </p>
        </div>
        {COLUMNS.map((col) => (
          <div key={col.title}>
            <h3 className="text-sm font-semibold text-navy">{col.title}</h3>
            <ul className="mt-2 space-y-1 text-sm text-slate-600">
              {col.links.map((l) => (
                <li key={l.href}>
                  <Link href={l.href} className="hover:text-accent">
                    {l.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
      <div className="border-t border-[var(--border)] px-4 py-4">
        <p className="mx-auto max-w-6xl text-xs text-slate-500">
          Reviews represent individual user experiences. Cadet Sea Report moderates for privacy,
          safety, and rule compliance, but does not independently verify every claim.
        </p>
      </div>
    </footer>
  );
}
