export function Disclaimer({ className = "" }: { className?: string }) {
  return (
    <div
      className={`rounded-md border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-900 ${className}`}
    >
      <strong className="font-semibold">Reviews are anonymous but moderated.</strong>{" "}
      Reviews represent individual user experiences. Cadet Sea Report moderates for privacy, safety,
      and rule compliance, but does not independently verify every claim.
    </div>
  );
}
