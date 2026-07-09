// Site-wide notice that this deployment is a preview/demo. Shown until a real
// database is connected: sample data only, and accounts/reviews are not saved.
export function DemoBanner() {
  return (
    <div className="bg-amber-100 text-amber-900 border-b border-amber-200">
      <div className="mx-auto max-w-6xl px-4 py-2 text-center text-xs sm:text-sm">
        <strong>Demo preview.</strong> Sample data only. Accounts and review
        submissions are not live yet and will not be saved.
      </div>
    </div>
  );
}
