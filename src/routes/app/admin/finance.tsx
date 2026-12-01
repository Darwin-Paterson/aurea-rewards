import { createFileRoute } from "@tanstack/react-router";
import { useCallback, useEffect, useState } from "react";
import { toast } from "sonner";
import { adminFinance, adminReviewSubscription, adminReviewWithdrawal, adminSetBankTransferDetails, adminSetMinimum, adminUpdatePlan } from "@/lib/aurea/api";
import { explain, fcfa, frDate, frDateTime, methodLabel, statusLabel } from "@/lib/aurea/format";
import { Badge, Button, Field } from "@/components/aurea/ui";
import type { AdminFinance, BankTransferDetails, Plan } from "@/lib/aurea/types";

export const Route = createFileRoute("/app/admin/finance")({ component: FinanceAdmin });

function FinanceAdmin() {
  const [data, setData] = useState<AdminFinance | null>(null);
  const [minimum, setMinimum] = useState("");
  const [bankTransfer, setBankTransfer] = useState<BankTransferDetails>({
    bankName: "",
    accountHolder: "",
    accountNumber: "",
    country: "",
  });
  const [error, setError] = useState<string | null>(null);
  const load = useCallback(() => {
    adminFinance()
      .then((finance) => {
        setData(finance);
        setMinimum(String(finance.minWithdrawal));
        setBankTransfer(finance.bankTransferDetails ?? { bankName: "", accountHolder: "", accountNumber: "", country: "" });
        setError(null);
      })
      .catch((caught) => setError(explain(caught)));
  }, []);
  useEffect(() => {
    load();
  }, [load]);

  return (
    <div className="space-y-8">
      {error ? <p className="text-danger">{error}</p> : null}
      <form
        className="flex flex-wrap items-end gap-3 rounded-3xl border border-line bg-surface p-4"
        onSubmit={(event) => {
          event.preventDefault();
          adminSetMinimum({ data: { amountFcfa: Number(minimum) } })
            .then(() => {
              toast.success("Seuil mis à jour");
              load();
            })
            .catch((caught) => toast.error(explain(caught)));
        }}
      >
        <Field label="Seuil de retrait (FCFA)" value={minimum} onChange={(event) => setMinimum(event.target.value)} inputMode="numeric" />
        <Button type="submit">Enregistrer</Button>
      </form>

      <form
        className="grid gap-3 rounded-3xl border border-line bg-surface p-4 md:grid-cols-2"
        onSubmit={(event) => {
          event.preventDefault();
          adminSetBankTransferDetails({ data: bankTransfer })
            .then(() => {
              toast.success("Coordonnées bancaires enregistrées");
              load();
            })
            .catch((caught) => toast.error(explain(caught)));
        }}
      >
        <h2 className="font-display text-2xl md:col-span-2">Compte de dépôt bancaire</h2>
        <Field label="Banque" value={bankTransfer.bankName} onChange={(event) => setBankTransfer({ ...bankTransfer, bankName: event.target.value })} required minLength={2} maxLength={100} />
        <Field label="Titulaire du compte" value={bankTransfer.accountHolder} onChange={(event) => setBankTransfer({ ...bankTransfer, accountHolder: event.target.value })} required minLength={2} maxLength={120} />
        <Field label="Numéro de compte ou IBAN" value={bankTransfer.accountNumber} onChange={(event) => setBankTransfer({ ...bankTransfer, accountNumber: event.target.value })} required minLength={4} maxLength={100} />
        <Field label="Pays" value={bankTransfer.country} onChange={(event) => setBankTransfer({ ...bankTransfer, country: event.target.value })} required minLength={2} maxLength={80} />
        <div className="md:col-span-2">
          <Button type="submit">Enregistrer le compte de dépôt</Button>
        </div>
      </form>

      <section>
        <h2 className="font-display text-2xl">Forfaits</h2>
        <div className="mt-3 space-y-3">
          {data?.plans.map((plan) => (
            <PlanEditor key={plan.id} plan={plan} onSaved={load} />
          ))}
        </div>
      </section>

      <section>
        <h2 className="font-display text-2xl">Retraits</h2>
        <ul className="mt-3 space-y-3">
          {data?.withdrawals.map((item) => (
            <li key={item.id} className="rounded-3xl border border-line bg-surface p-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <p className="font-medium">{item.displayName}</p>
                <Badge tone={item.status === "pending" ? "gold" : item.status === "approved" ? "ok" : "danger"}>
                  {statusLabel(item.status, "withdrawal")}
                </Badge>
              </div>
              <p className="text-sm text-muted">{item.email}</p>
              <p className="mt-1 text-sm tabular-nums">
                {fcfa(item.amountFcfa)} · {methodLabel(item.method)} · {item.destination}
              </p>
              <p className="text-xs text-subtle">{frDateTime(item.createdAt)}</p>
              {item.status === "pending" ? (
                <div className="mt-3 flex gap-2">
                  <Button
                    size="sm"
                    onClick={() => {
                      adminReviewWithdrawal({ data: { id: item.id, decision: "approved" } })
                        .then(() => {
                          toast.success("Retrait marqué comme versé");
                          load();
                        })
                        .catch((caught) => toast.error(explain(caught)));
                    }}
                  >
                    Valider
                  </Button>
                  <Button
                    size="sm"
                    variant="danger"
                    onClick={() => {
                      adminReviewWithdrawal({ data: { id: item.id, decision: "rejected" } })
                        .then(() => {
                          toast.success("Retrait refusé, solde recrédité");
                          load();
                        })
                        .catch((caught) => toast.error(explain(caught)));
                    }}
                  >
                    Refuser
                  </Button>
                </div>
              ) : null}
            </li>
          ))}
        </ul>
      </section>

      <section>
        <h2 className="font-display text-2xl">Paiements des forfaits</h2>
        <ul className="mt-3 space-y-3">
          {data?.subscriptions.map((item) => (
            <li key={item.id} className="rounded-3xl border border-line bg-surface p-4 text-sm">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <p className="font-medium text-ink">{item.displayName} <span className="font-normal text-muted">· {item.email}</span></p>
                <Badge tone={item.status === "pending" ? "gold" : item.status === "active" ? "ok" : item.status === "rejected" ? "danger" : "neutral"}>{statusLabel(item.status, "subscription")}</Badge>
              </div>
              <p className="mt-1 text-muted">{item.planName} · {fcfa(item.amountFcfa)} · {methodLabel(item.method)}</p>
              {item.status === "active" ? <p className="mt-1 text-xs text-subtle">Actif jusqu’au {frDate(item.endsOn)}</p> : null}
              {item.paymentProof ? (
                <a href={item.paymentProof} target="_blank" rel="noreferrer" className="mt-3 inline-block">
                  <img src={item.paymentProof} alt={`Capture du paiement de ${item.displayName}`} className="max-h-64 max-w-full rounded-xl border border-line object-contain" />
                  <span className="mt-1 block text-xs text-muted">Ouvrir la capture</span>
                </a>
              ) : item.status === "pending" ? <p className="mt-2 text-danger">Capture manquante : ne validez pas ce paiement.</p> : null}
              {item.status === "pending" ? (
                <div className="mt-3 flex flex-wrap gap-2">
                  <Button size="sm" disabled={!item.paymentProof} onClick={() => {
                    adminReviewSubscription({ data: { id: item.id, decision: "approved" } })
                      .then(() => { toast.success("Paiement vérifié, forfait activé"); load(); })
                      .catch((caught) => toast.error(explain(caught)));
                  }}>Valider et activer</Button>
                  <Button size="sm" variant="danger" onClick={() => {
                    adminReviewSubscription({ data: { id: item.id, decision: "rejected" } })
                      .then(() => { toast.success("Paiement refusé"); load(); })
                      .catch((caught) => toast.error(explain(caught)));
                  }}>Refuser</Button>
                </div>
              ) : null}
            </li>
          ))}
        </ul>
        {data && data.subscriptions.length === 0 ? <p className="mt-3 text-sm text-muted">Aucune demande de paiement pour le moment.</p> : null}
      </section>
    </div>
  );
}

function PlanEditor({ plan, onSaved }: { plan: Plan; onSaved: () => void }) {
  const [price, setPrice] = useState(String(plan.priceFcfa));
  const [reward, setReward] = useState(String(plan.dailyRewardFcfa));
  const [days, setDays] = useState(String(plan.durationDays));
  const [active, setActive] = useState(plan.active);
  return (
    <form
      className="grid gap-3 rounded-3xl border border-line bg-surface p-4 md:grid-cols-4"
      onSubmit={(event) => {
        event.preventDefault();
        adminUpdatePlan({
          data: {
            id: plan.id,
            priceFcfa: Number(price),
            dailyRewardFcfa: Number(reward),
            durationDays: Number(days),
            active,
          },
        })
          .then(() => {
            toast.success(`${plan.name} mis à jour`);
            onSaved();
          })
          .catch((caught) => toast.error(explain(caught)));
      }}
    >
      <p className="font-display text-xl md:col-span-4">{plan.name}</p>
      <Field label="Prix" value={price} onChange={(event) => setPrice(event.target.value)} inputMode="numeric" />
      <Field label="Récompense / jour" value={reward} onChange={(event) => setReward(event.target.value)} inputMode="numeric" />
      <Field label="Durée (jours)" value={days} onChange={(event) => setDays(event.target.value)} inputMode="numeric" />
      <label className="flex h-11 items-end gap-2 pb-2 text-sm">
        <input type="checkbox" checked={active} onChange={(event) => setActive(event.target.checked)} />
        En vente
      </label>
      <div className="md:col-span-4">
        <Button type="submit" size="sm" variant="secondary">Enregistrer {plan.name}</Button>
      </div>
    </form>
  );
}
