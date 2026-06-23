export function SearchBar({
  defaultValue = "",
  size = "lg",
}: {
  defaultValue?: string;
  size?: "md" | "lg";
}) {
  const inputClass =
    size === "lg" ? "px-4 py-3 text-base" : "px-3 py-2 text-sm";
  return (
    <form action="/ships" method="get" className="flex w-full gap-2">
      <input
        type="text"
        name="q"
        defaultValue={defaultValue}
        placeholder="Search by ship name or IMO number…"
        aria-label="Search by ship name or IMO number"
        className={`w-full rounded-md border border-[var(--border)] bg-white text-foreground shadow-sm outline-none focus:border-accent focus:ring-2 focus:ring-accent/30 ${inputClass}`}
      />
      <button
        type="submit"
        className={`shrink-0 rounded-md bg-navy font-medium text-white hover:bg-navy-700 ${inputClass}`}
      >
        Search
      </button>
    </form>
  );
}
