import { createFileRoute } from "@tanstack/react-router";
import { useCallback, useEffect, useState } from "react";
import { toast } from "sonner";
import { adminGetLineup, adminSetLineup } from "@/lib/aurea/api";
import { explain, frDate } from "@/lib/aurea/format";
import { Button } from "@/components/aurea/ui";
import type { LineupData } from "@/lib/aurea/types";

export const Route = createFileRoute("/app/admin/lineup")({ component: LineupAdmin });

function LineupAdmin() {
  const [data, setData] = useState<LineupData | null>(null);
  const [selected, setSelected] = useState<number[]>([]);
  const [error, setError] = useState<string | null>(null);
  const load = useCallback(() => {
    adminGetLineup()
      .then((lineup) => {
        setData(lineup);
        setSelected(lineup.selectedIds);
        setError(null);
      })
      .catch((caught) => setError(explain(caught)));
  }, []);
  useEffect(() => {
    load();
  }, [load]);

  function toggle(id: number) {
    setSelected((current) => {
      if (current.includes(id)) return current.filter((item) => item !== id);
      if (current.length >= 4) return current;
      return [...current, id];
    });
  }

  return (
    <div>
      <p className="text-sm text-muted">{data ? frDate(data.today) : "Aujourd'hui"} · {selected.length}/4</p>
      <h2 className="mt-1 font-display text-2xl">Programmer les quatre hôtels</h2>
      {error ? <p className="mt-3 text-danger">{error}</p> : null}
      <ul className="mt-4 space-y-2">
        {data?.hotels.map((hotel) => {
          const on = selected.includes(hotel.id);
          return (
            <li key={hotel.id}>
              <button
                type="button"
                onClick={() => toggle(hotel.id)}
                className={`flex w-full items-center gap-3 rounded-3xl border p-3 text-left ${on ? "border-navy bg-surface" : "border-line bg-surface"}`}
                aria-pressed={on}
              >
                <img src={hotel.imageUrl} alt="" className="size-14 rounded-lg object-cover" />
                <span>
                  <span className="block font-medium">{hotel.name}</span>
                  <span className="text-sm text-muted">
                    {hotel.city}, {hotel.country}
                  </span>
                </span>
              </button>
            </li>
          );
        })}
      </ul>
      <Button
        className="mt-4"
        disabled={selected.length !== 4}
        onClick={() => {
          adminSetLineup({ data: { hotelIds: selected } })
            .then(() => toast.success("Sélection publiée pour aujourd'hui"))
            .catch((caught) => toast.error(explain(caught)));
        }}
      >
        Publier la sélection
      </Button>
    </div>
  );
}
