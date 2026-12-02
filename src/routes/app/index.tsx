import { Link, Navigate, createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { toast } from "sonner";
import { rateHotel } from "@/lib/aurea/api";
import { explain, fcfa } from "@/lib/aurea/format";
import { HotelCard } from "@/components/aurea/hotel-card";
import { useAurea, useHome } from "@/components/aurea/provider";
import { buttonVariants } from "@/components/aurea/ui";

export const Route = createFileRoute("/app/")({ component: TodayPage });

function TodayPage() {
  const home = useHome();
  const { refresh } = useAurea();
  const [busyId, setBusyId] = useState<number | null>(null);
  if (home.profile.role === "admin") return <Navigate to="/app/admin" />;
  const total = home.hotels.length;
  const done = home.ratedCount >= total && total > 0;
  const width = total === 0 ? 0 : Math.round((home.ratedCount / total) * 100);

  return (
    <div>
      <h1 className="mt-1 font-display text-4xl tracking-tight text-ink">Aujourd'hui</h1>
      <p className="mt-2 text-muted">
        {home.ratedCount}/{total || 4} hôtels notés aujourd'hui
        {home.streak > 1 ? ` · série de ${home.streak} jours` : ""}
      </p>
      <div
        className="mt-4 h-1.5 overflow-hidden rounded-full bg-paper-2"
        role="progressbar"
        aria-valuenow={home.ratedCount}
        aria-valuemin={0}
        aria-valuemax={total || 4}
      >
        <div className="h-full bg-navy transition-[width] duration-200" style={{ width: `${width}%` }} />
      </div>

      {!home.plan ? (
        <div className="mt-6 flex flex-wrap items-center justify-between gap-3 rounded-3xl border border-line bg-surface p-4">
          <Link to="/app/plans" className={buttonVariants()}>
            Choisir un forfait
          </Link>
        </div>
      ) : done ? (
        <div className="mt-6 rounded-3xl border border-line bg-surface p-4">
          <p className="text-sm text-muted">Récompense du jour</p>
          <p className="font-display text-4xl tabular-nums text-ink">
            {home.rewardFcfa != null ? fcfa(home.rewardFcfa) : fcfa(home.plan.dailyRewardFcfa)}
          </p>
        </div>
      ) : null}

      {total === 0 ? (
        <p className="mt-8 text-muted">Aucun hôtel n'est programmé pour aujourd'hui.</p>
      ) : (
        <div className="mt-6 grid gap-4 lg:grid-cols-2">
          {home.hotels.map((hotel) => (
            <HotelCard
              key={hotel.id}
              hotel={hotel}
              locked={!home.plan}
              busy={busyId === hotel.id}
              onSubmit={(stars, comment) => {
                setBusyId(hotel.id);
                rateHotel({ data: { hotelId: hotel.id, stars, comment } })
                  .then(async (result) => {
                    await refresh();
                    if (result.granted && result.rewardFcfa) {
                      toast.success(`Récompense créditée : ${fcfa(result.rewardFcfa)}`);
                    } else {
                      toast.success("Note enregistrée");
                    }
                  })
                  .catch((error) => toast.error(explain(error)))
                  .finally(() => setBusyId(null));
              }}
            />
          ))}
        </div>
      )}
    </div>
  );
}
