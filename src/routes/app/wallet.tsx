import { Link, createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import { getWallet, requestWithdrawal } from "@/lib/aurea/api";
import { PAY_METHODS, explain, fcfa, frDate, frDateTime, methodLabel, statusLabel } from "@/lib/aurea/format";
import { useAurea } from "@/components/aurea/provider";
import { Badge, Button, Empty, Field, PageHead, SelectField } from "@/components/aurea/ui";
import type { PayMethod } from "@/lib/aurea/format";
import type { WalletData } from "@/lib/aurea/types";

export const Route = createFileRoute("/app/wallet")({ component: WalletPage });

function WalletPage() {
  const { refresh } = useAurea();
  const [wallet, setWallet] = useState<WalletData | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [amount, setAmount] = useState("");
  const [method, setMethod] = useState<PayMethod>("mtn");
  const [destination, setDestination] = useState("");
  const [bankName, setBankName] = useState("");
  const [accountHolder, setAccountHolder] = useState("");
  const [accountNumber, setAccountNumber] = useState("");
  const [busy, setBusy] = useState(false);

  function load() {
    getWallet()
      .then((data) => {
        setWallet(data);
        setError(null);
      })
      .catch((caught) => setError(explain(caught)));
  }

  useEffect(() => {
    load();
  }, []);

  const needsReferral =
    (wallet?.approvedWithdrawalCount ?? 0) >= 2 &&
    (wallet?.referredCount ?? 0) < 1;

  return (
    <div>
      <PageHead title="Portefeuille" />
      {error ? <p className="mb-4 text-danger">{error}</p> : null}
      <section className="rounded-3xl border border-line bg-surface p-4">
        <p className="text-sm text-muted">Solde disponible</p>
        <p className="font-display text-5xl tabular-nums text-ink">{wallet ? fcfa(wallet.balanceFcfa) : "—"}</p>
        <p className="mt-2 text-sm text-subtle">
          Seuil de retrait : {wallet ? fcfa(wallet.minWithdrawal) : "—"}.
        </p>
        {needsReferral ? (
          <div className="mt-4 rounded-2xl border border-line bg-paper-2 p-4 text-sm text-ink" role="alert">
            <p className="font-semibold">Parrainage requis pour votre prochain retrait</p>
            <p className="mt-1 text-muted">
              Après deux retraits validés, vous devez parrainer une personne. Partagez votre lien depuis votre profil et demandez à cette personne de créer son compte avec ce lien.
            </p>
            <Link to="/app/profile" className="mt-2 inline-block font-medium underline underline-offset-2">
              Ouvrir mon profil
            </Link>
          </div>
        ) : null}
        <form
          className="mt-5 grid gap-3 md:grid-cols-2"
          onSubmit={(event) => {
            event.preventDefault();
            const amountFcfa = Number(amount);
            if (!Number.isInteger(amountFcfa) || amountFcfa <= 0) {
              toast.error("Indiquez un montant entier.");
              return;
            }
            setBusy(true);
            const request = method === "bank"
              ? { amountFcfa, method, bankName, accountHolder, accountNumber }
              : { amountFcfa, method, destination };
            requestWithdrawal({ data: request })
              .then(async () => {
                setAmount("");
                setDestination("");
                setBankName("");
                setAccountHolder("");
                setAccountNumber("");
                await refresh();
                load();
                toast.success("Demande envoyée");
              })
              .catch((caught) => toast.error(explain(caught)))
              .finally(() => setBusy(false));
          }}
        >
          <Field label="Montant (FCFA)" inputMode="numeric" value={amount} onChange={(event) => setAmount(event.target.value)} required />
          <SelectField label="Moyen" value={method} onChange={(event) => { setMethod(event.target.value as PayMethod); setDestination(""); }}>
            {PAY_METHODS.map((id) => (
              <option key={id} value={id}>
                {methodLabel(id)}
              </option>
            ))}
          </SelectField>
          {method === "bank" ? (
            <>
              <Field label="Titulaire du compte" value={accountHolder} onChange={(event) => setAccountHolder(event.target.value)} required minLength={2} maxLength={120} />
              <Field label="Banque" value={bankName} onChange={(event) => setBankName(event.target.value)} required minLength={2} maxLength={100} />
              <Field label="Numéro de compte ou IBAN" value={accountNumber} onChange={(event) => setAccountNumber(event.target.value)} required minLength={4} maxLength={100} />
            </>
          ) : (
            <Field label="Numéro mobile" value={destination} onChange={(event) => setDestination(event.target.value)} required minLength={3} maxLength={80} />
          )}
          <div className="flex items-end">
            <Button type="submit" className="w-full" disabled={busy || needsReferral}>
              {busy ? "Envoi…" : needsReferral ? "Parrainage requis" : "Retirer mes gains"}
            </Button>
          </div>
        </form>
      </section>

      <section className="mt-8">
        <h2 className="font-display text-2xl text-ink">Gains</h2>
        {wallet && wallet.rewards.length === 0 ? (
          <p className="mt-2 text-sm text-muted">Aucune récompense pour le moment.</p>
        ) : (
          <ul className="mt-3 divide-y divide-line rounded-3xl border border-line bg-surface">
            {wallet?.rewards.map((reward) => (
              <li key={reward.id} className="flex items-center justify-between px-4 py-3 text-sm">
                <span>{frDate(reward.day)}</span>
                <span className="tabular-nums font-medium">{fcfa(reward.amountFcfa)}</span>
              </li>
            ))}
          </ul>
        )}
      </section>

      <section className="mt-8">
        <h2 className="font-display text-2xl text-ink">Retraits</h2>
        {wallet && wallet.withdrawals.length === 0 ? (
          <div className="mt-3">
            <Empty title="Aucun retrait" />
          </div>
        ) : (
          <ul className="mt-3 space-y-3">
            {wallet?.withdrawals.map((item) => (
              <li key={item.id} className="rounded-3xl border border-line bg-surface p-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <p className="font-medium tabular-nums">{fcfa(item.amountFcfa)}</p>
                  <Badge tone={item.status === "rejected" ? "danger" : item.status === "approved" ? "ok" : "neutral"}>
                    {statusLabel(item.status, "withdrawal")}
                  </Badge>
                </div>
                <p className="mt-1 text-sm text-muted">
                  {methodLabel(item.method)} · {item.destination}
                </p>
                <p className="text-xs text-subtle">{frDateTime(item.createdAt)}</p>
                {item.note ? <p className="mt-2 text-sm text-ink">{item.note}</p> : null}
              </li>
            ))}
          </ul>
        )}
      </section>

      <section className="mt-8">
        <h2 className="font-display text-2xl text-ink">Abonnements</h2>
        <ul className="mt-3 space-y-3">
          {wallet?.subscriptions.map((item) => (
            <li key={item.id} className="rounded-3xl border border-line bg-surface p-4 text-sm">
              <div className="flex items-center justify-between gap-2">
                <p className="font-medium text-ink">{item.planName}</p>
                <Badge>{statusLabel(item.status, "subscription")}</Badge>
              </div>
              <p className="mt-1 text-muted">
                {fcfa(item.amountFcfa)} · {methodLabel(item.method)} · jusqu'au {frDate(item.endsOn)}
              </p>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
