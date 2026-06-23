export function PageShell({
  title,
  intro,
  children,
}: {
  title: string;
  intro?: string;
  children: React.ReactNode;
}) {
  return (
    <div className="mx-auto max-w-3xl px-4 py-10">
      <h1 className="text-3xl font-bold text-navy">{title}</h1>
      {intro && <p className="mt-3 text-slate-600">{intro}</p>}
      <div className="mt-6 space-y-6 text-sm leading-6 text-slate-700">{children}</div>
    </div>
  );
}

export function Section({ heading, children }: { heading: string; children: React.ReactNode }) {
  return (
    <section>
      <h2 className="text-lg font-semibold text-navy">{heading}</h2>
      <div className="mt-2 space-y-2">{children}</div>
    </section>
  );
}
