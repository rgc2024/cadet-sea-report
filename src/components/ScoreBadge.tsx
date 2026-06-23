import { badgeForScore } from "@/lib/scoring";
import { formatScore } from "@/lib/format";

export function ScoreBadge({
  score,
  label,
  size = "md",
}: {
  score: number | null;
  label?: string;
  size?: "sm" | "md" | "lg";
}) {
  const badge = badgeForScore(score);
  const scoreClass =
    size === "lg" ? "text-3xl" : size === "sm" ? "text-base" : "text-xl";
  return (
    <div className="flex flex-col gap-1">
      {label && <span className="text-xs font-medium uppercase tracking-wide text-slate-500">{label}</span>}
      <div className="flex items-center gap-2">
        <span className={`font-bold text-navy ${scoreClass}`}>{formatScore(score)}</span>
        {score !== null && <span className="text-sm text-slate-400">/ 10</span>}
        <span className={`badge ${badge.className}`}>{badge.label}</span>
      </div>
    </div>
  );
}
