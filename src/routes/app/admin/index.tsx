import { createFileRoute } from "@tanstack/react-router";
import { useCallback, useEffect, useState } from "react";
import { toast } from "sonner";
import { adminBroadcast, adminOverview } from "@/lib/aurea/api";
import { explain, fcfa } from "@/lib/aurea/format";
import { RatingsChart } from "@/components/aurea/chart";
import { Button, Field, TextArea } from "@/components/aurea/ui";
import type { AdminOverview } from "@/lib/aurea/types";

export const Route = createFileRoute("/app/admin/")({ component: AdminHome });

function AdminHome() {
  const [data, setData] = useState<AdminOverview | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [title, setTitle] = useState("");
  const [body, setBody] = useState("");
  const [busy, setBusy] = useState(false);
  const load = useCallback(() => {
    adminOverview()
      .then((overview) => {
        setData(overview);
        setError(null);
      })
      .catch((caught) => setError(explain(caught)));
  }, []);
  useEffect(() => {
    load();
  }, [load]);

  const stats = data
    ? [
        ["Membres", String(data.users)],
        ["Hôtels actifs", String(data.hotels)],
        ["Avis", String(data.ratings)],
        ["Forfaits actifs", String(data.activeSubs)],
        ["Retraits en attente", String(data.pendingWithdrawals)],
        ["Retraits versés", fcfa(data.rewardsPaid)],
      ]
    : [];

  return (
    <div className="space-y-6">
      {error ? <p className="text-danger">{error}</p> : null}
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {stats.map(([label, value]) => (
          <article key={label} className="rounded-3xl border border-line bg-surface p-4">
            <p className="text-sm text-muted">{label}</p>
            <p className="mt-2 font-display text-3xl tabular-nums text-ink">{value}</p>
          </article>
        ))}
      </div>
      <section className="rounded-3xl border border-line bg-surface p-4">
        <h2 className="font-display text-2xl">Avis sur 14 jours</h2>
        <div className="mt-4">{data ? <RatingsChart series={data.series} /> : <div className="h-56 rounded-lg bg-paper" />}</div>
        {data && data.planMix.length > 0 ? (
          <ul className="mt-4 flex flex-wrap gap-4 text-sm text-muted">
            {data.planMix.map((plan) => (
              <li key={plan.name}>
                {plan.name} <span className="tabular-nums text-ink">{plan.count}</span>
              </li>
            ))}
          </ul>
        ) : null}
      </section>
      <form
        className="space-y-3 rounded-3xl border border-line bg-surface p-4"
        onSubmit={(event) => {
          event.preventDefault();
          setBusy(true);
          adminBroadcast({ data: { title, body } })
            .then((result) => {
              setTitle("");
              setBody("");
              toast.success(`Message envoyé à ${result.count} membres`);
            })
            .catch((caught) => toast.error(explain(caught)))
            .finally(() => setBusy(false));
        }}
      >
        <h2 className="font-display text-2xl">Message aux membres</h2>
        <Field label="Titre" value={title} onChange={(event) => setTitle(event.target.value)} required minLength={2} />
        <TextArea label="Texte" value={body} onChange={(event) => setBody(event.target.value)} required minLength={2} />
        <Button type="submit" disabled={busy}>
          {busy ? "Envoi…" : "Envoyer"}
        </Button>
      </form>
    </div>
  );
}
