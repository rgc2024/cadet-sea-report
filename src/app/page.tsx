import Link from "next/link";
import { SearchBar } from "@/components/SearchBar";
import { ShipCard } from "@/components/ShipCard";
import { ReviewCard } from "@/components/ReviewCard";
import { Disclaimer } from "@/components/Disclaimer";
import { getRecentApprovedReviews, getReviews, getShips } from "@/lib/data/repository";
import { cadetShippingScore } from "@/lib/scoring";

export default async function HomePage() {
  const [ships, allReviews, recent] = await Promise.all([
    getShips(),
    getReviews(),
    getRecentApprovedReviews(4),
  ]);

  const shipSummaries = ships
    .map((ship) => {
      const shipReviews = allReviews.filter((r) => r.ship_id === ship.id);
      const approved = shipReviews.filter((r) => r.moderation_status === "approved");
      return {
        ship,
        cadetScore: cadetShippingScore(shipReviews),
        reviewCount: approved.length,
      };
    })
    .filter((s) => s.cadetScore !== null)
    .sort((a, b) => (b.cadetScore ?? 0) - (a.cadetScore ?? 0))
    .slice(0, 3);

  const shipById = new Map(ships.map((s) => [s.id, s]));

  return (
    <div>
      {/* Hero */}
      <section className="bg-navy text-white">
        <div className="mx-auto max-w-4xl px-4 py-16 text-center">
          <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">
            Know the ship before you sail
          </h1>
          <p className="mx-auto mt-3 max-w-2xl text-slate-200">
            Cadet Sea Report lets cadets and mariners search any vessel by name or IMO number and
            read honest, anonymous, moderated reviews about pay, safety, training, workload, and
            life aboard.
          </p>
          <div className="mx-auto mt-6 max-w-2xl">
            <SearchBar />
          </div>
          <p className="mt-3 text-sm text-slate-300">
            Reading reviews is free and requires no account.{" "}
            <Link href="/review/new" className="underline">
              Write a review
            </Link>{" "}
            after a quick verification.
          </p>
        </div>
      </section>

      <div className="mx-auto max-w-6xl space-y-12 px-4 py-10">
        <Disclaimer />

        {/* How it works */}
        <section>
          <h2 className="text-xl font-semibold text-navy">How it works</h2>
          <div className="mt-4 grid gap-4 sm:grid-cols-3">
            {[
              {
                title: "1. Search a vessel",
                body: "Find a ship by name or IMO number. We check our database first; you can suggest a ship if it is missing.",
              },
              {
                title: "2. Read anonymous reviews",
                body: "See structured ratings and two scores: a Cadet Shipping Score and an Overall Mariner Score.",
              },
              {
                title: "3. Share your experience",
                body: "Verified cadets and mariners can post. Every review is moderated for privacy and safety before going public.",
              },
            ].map((c) => (
              <div key={c.title} className="rounded-lg border border-[var(--border)] bg-white p-5">
                <h3 className="font-semibold text-navy">{c.title}</h3>
                <p className="mt-2 text-sm text-slate-600">{c.body}</p>
              </div>
            ))}
          </div>
        </section>

        {/* Top-rated cadet ships */}
        <section>
          <div className="flex items-center justify-between">
            <h2 className="text-xl font-semibold text-navy">Top-rated cadet ships</h2>
            <Link href="/ships" className="text-sm text-accent hover:underline">
              Browse all vessels →
            </Link>
          </div>
          {shipSummaries.length > 0 ? (
            <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {shipSummaries.map((s) => (
                <ShipCard
                  key={s.ship.id}
                  ship={s.ship}
                  cadetScore={s.cadetScore}
                  reviewCount={s.reviewCount}
                />
              ))}
            </div>
          ) : (
            <p className="mt-4 text-sm text-slate-500">No rated ships yet.</p>
          )}
        </section>

        {/* Recent approved reviews */}
        <section>
          <h2 className="text-xl font-semibold text-navy">Recent reviews</h2>
          {recent.length > 0 ? (
            <div className="mt-4 grid gap-4 lg:grid-cols-2">
              {recent.map((r) => {
                const ship = shipById.get(r.ship_id);
                return (
                  <ReviewCard
                    key={r.id}
                    review={r}
                    shipName={ship?.name}
                    shipImo={ship ? (ship.imo_number ?? ship.id) : undefined}
                  />
                );
              })}
            </div>
          ) : (
            <p className="mt-4 text-sm text-slate-500">No reviews yet.</p>
          )}
        </section>
      </div>
    </div>
  );
}
