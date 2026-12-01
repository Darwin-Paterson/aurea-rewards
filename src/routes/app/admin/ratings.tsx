import { createFileRoute } from "@tanstack/react-router";
import { useCallback, useEffect, useState } from "react";
import { toast } from "sonner";
import { adminDeleteRating, adminRatings } from "@/lib/aurea/api";
import { explain, frDate } from "@/lib/aurea/format";
import { Stars } from "@/components/aurea/stars";
import { Button, Empty } from "@/components/aurea/ui";
import type { AdminRating } from "@/lib/aurea/types";

export const Route = createFileRoute("/app/admin/ratings")({ component: RatingsAdmin });

function RatingsAdmin() {
  const [rows, setRows] = useState<AdminRating[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const load = useCallback(() => {
    adminRatings()
      .then((items) => {
        setRows(items);
        setError(null);
      })
      .catch((caught) => setError(explain(caught)));
  }, []);
  useEffect(() => {
    load();
  }, [load]);

  return (
    <div>
      {error ? <p className="mb-3 text-danger">{error}</p> : null}
      {rows && rows.length === 0 ? <Empty title="Aucun avis" /> : null}
      <ul className="space-y-3">
        {rows?.map((row) => (
          <li key={row.id} className="rounded-3xl border border-line bg-surface p-4">
            <div className="flex flex-wrap items-start justify-between gap-2">
              <div>
                <p className="font-medium">{row.hotelName}</p>
                <p className="text-sm text-muted">
                  {row.displayName} · {row.email} · {frDate(row.day)}
                </p>
              </div>
              <Button
                size="sm"
                variant="danger"
                onClick={() => {
                  adminDeleteRating({ data: { id: row.id } })
                    .then(() => {
                      load();
                      toast.success("Avis retiré");
                    })
                    .catch((caught) => toast.error(explain(caught)));
                }}
              >
                Retirer
              </Button>
            </div>
            <Stars value={row.stars} readOnly />
            {row.comment ? <p className="text-sm text-ink">{row.comment}</p> : null}
          </li>
        ))}
      </ul>
    </div>
  );
}
