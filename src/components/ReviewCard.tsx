import Link from "next/link";
import type { Review } from "@/lib/types";
import { RECOMMENDATION_LABELS } from "@/lib/types";

const RATING_FIELDS: { key: keyof Review; label: string }[] = [
  { key: "pay_accuracy_rating", label: "Pay & allowances" },
  { key: "training_quality_rating", label: "Training" },
  { key: "safety_culture_rating", label: "Safety" },
  { key: "workload_fatigue_rating", label: "Workload" },
  { key: "food_rating", label: "Food" },
  { key: "berthing_rating", label: "Berthing" },
  { key: "internet_rating", label: "Internet" },
  { key: "port_time_rating", label: "Port time" },
];

const RECOMMEND_CLASS: Record<string, string> = {
  yes: "text-emerald-700",
  maybe: "text-amber-700",
  no: "text-orange-700",
  absolutely_not: "text-red-700",
};

// Anonymous public display of a single review. Shows only the public role label
// and structured ratings — never name, email, dates, school, or credentials.
export function ReviewCard({
  review,
  shipName,
  shipImo,
}: {
  review: Review;
  shipName?: string;
  shipImo?: string;
}) {
  return (
    <article className="rounded-lg border border-[var(--border)] bg-white p-4 shadow-sm">
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div>
          <p className="font-semibold text-navy">{review.public_role_label}</p>
          {shipName && shipImo && (
            <Link href={`/ships/${shipImo}`} className="text-xs text-accent hover:underline">
              {shipName}
            </Link>
          )}
        </div>
        <div className="text-right">
          <div className="text-2xl font-bold text-navy">
            {review.overall_rating}
            <span className="text-sm font-normal text-slate-400">/10</span>
          </div>
          <div className={`text-xs font-medium ${RECOMMEND_CLASS[review.would_recommend]}`}>
            Recommend: {RECOMMENDATION_LABELS[review.would_recommend]}
          </div>
        </div>
      </div>

      <p className="mt-3 whitespace-pre-line text-sm text-slate-700">{review.review_text}</p>

      <dl className="mt-4 grid grid-cols-2 gap-x-6 gap-y-1 text-xs sm:grid-cols-4">
        {RATING_FIELDS.map((f) => (
          <div key={String(f.key)} className="flex items-center justify-between gap-2">
            <dt className="text-slate-500">{f.label}</dt>
            <dd className="font-semibold text-navy">{review[f.key] as number}</dd>
          </div>
        ))}
      </dl>
    </article>
  );
}
