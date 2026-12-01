import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { getHistory } from "@/lib/aurea/api";
import { explain, frDate } from "@/lib/aurea/format";
import { Stars } from "@/components/aurea/stars";
import { Empty, PageHead } from "@/components/aurea/ui";
import type { HistoryItem } from "@/lib/aurea/types";

export const Route = createFileRoute("/app/history")({ component: HistoryPage });

function HistoryPage() {
  const [items, setItems] = useState<HistoryItem[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  useEffect(() => {
    getHistory()
      .then(setItems)
      .catch((caught) => setError(explain(caught)));
  }, []);

  const groups = new Map<string, HistoryItem[]>();
  for (const item of items ?? []) {
    const list = groups.get(item.day) ?? [];
    list.push(item);
    groups.set(item.day, list);
  }

  return (
    <div>
      <PageHead title="Historique" />
      {error ? <p className="text-danger">{error}</p> : null}
      {!items ? <div className="h-40 animate-pulse rounded-3xl bg-paper-2" /> : null}
      {items && items.length === 0 ? <Empty title="Aucun avis" /> : null}
      <div className="space-y-8">
        {[...groups.entries()].map(([day, rows]) => (
          <section key={day}>
            <h2 className="text-sm font-medium text-muted">{frDate(day)}</h2>
            <ul className="mt-3 space-y-3">
              {rows.map((item) => (
                <li key={item.id} className="flex gap-3 rounded-3xl border border-line bg-surface p-4">
                  <img src={item.imageUrl} alt="" className="size-16 rounded-lg object-cover" />
                  <div className="min-w-0">
                    <p className="font-display text-xl text-ink">{item.hotelName}</p>
                    <p className="text-sm text-muted">
                      {item.city}, {item.country}
                    </p>
                    <Stars value={item.stars} readOnly />
                    {item.comment ? <p className="text-sm text-ink">{item.comment}</p> : null}
                  </div>
                </li>
              ))}
            </ul>
          </section>
        ))}
      </div>
    </div>
  );
}
