// Placeholder ad/sponsor slot. Monetization is NOT active in the MVP. These
// render as clearly-labeled reserved spaces so the layout and framework exist
// for future sponsors without affecting reviews or scores in any way.
export function MonetizationSlot({ label }: { label: string }) {
  return (
    <div className="rounded-md border border-dashed border-slate-300 bg-slate-50 px-4 py-6 text-center">
      <p className="text-xs font-semibold uppercase tracking-wide text-slate-400">
        Sponsor slot
      </p>
      <p className="mt-1 text-sm text-slate-500">{label}</p>
      <p className="mt-1 text-xs text-slate-400">
        Reserved for future partners. Paid features do not influence review scores or moderation.
      </p>
    </div>
  );
}
