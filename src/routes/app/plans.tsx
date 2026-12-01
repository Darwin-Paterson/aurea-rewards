import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { toast } from "sonner";
import { purchasePlan } from "@/lib/aurea/api";
import { SUBSCRIPTION_PAY_METHODS, explain, fcfa, frDate, methodLabel } from "@/lib/aurea/format";
import { PlanCards } from "@/components/aurea/plan-cards";
import { useAurea, useHome } from "@/components/aurea/provider";
import { Button, Modal, PageHead, SelectField } from "@/components/aurea/ui";
import type { SubscriptionPayMethod } from "@/lib/aurea/format";
import type { Plan } from "@/lib/aurea/types";

export const Route = createFileRoute("/app/plans")({ component: PlansPage });

function PlansPage() {
  const home = useHome();
  const { refresh } = useAurea();
  const [plan, setPlan] = useState<Plan | null>(null);
  const [method, setMethod] = useState<SubscriptionPayMethod>("mtn");
  const [paymentProof, setPaymentProof] = useState("");
  const [proofName, setProofName] = useState("");
  const [proofError, setProofError] = useState("");
  const [busy, setBusy] = useState(false);

  function readProof(file?: File) {
    setProofError("");
    setPaymentProof("");
    setProofName("");
    if (!file) return;
    if (!["image/jpeg", "image/png", "image/webp"].includes(file.type)) {
      setProofError("Choisissez une capture au format JPG, PNG ou WebP.");
      return;
    }
    if (file.size > 2 * 1024 * 1024) {
      setProofError("La capture doit faire 2 Mo maximum.");
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === "string") {
        setPaymentProof(reader.result);
        setProofName(file.name);
      } else {
        setProofError("Impossible de lire cette capture. Réessayez.");
      }
    };
    reader.onerror = () => setProofError("Impossible de lire cette capture. Réessayez.");
    reader.readAsDataURL(file);
  }

  return (
    <div>
      <PageHead
        kicker={home.plan ? `Actif jusqu'au ${frDate(home.plan.endsOn)}` : "Aucun forfait actif"}
        title="Forfaits"
      />
      <PlanCards plans={home.plans} currentId={home.plan?.planId} onChoose={(selected) => {
        setMethod("mtn");
        setPaymentProof("");
        setProofName("");
        setProofError("");
        setPlan(selected);
      }} />
      <Modal open={plan != null} onOpenChange={(open) => { if (!open) setPlan(null); }} title={plan ? plan.name : "Forfait"}>
        {plan ? (
          <form
            className="space-y-4"
            onSubmit={(event) => {
              event.preventDefault();
              if (!paymentProof) {
                setProofError("Ajoutez la capture du paiement pour envoyer la demande.");
                return;
              }
              setBusy(true);
              purchasePlan({ data: { planId: plan.id, method, paymentProof } })
                .then(async (result) => {
                  await refresh();
                  setPlan(null);
                  setPaymentProof("");
                  setProofName("");
                  toast.success(`Demande envoyée pour ${result.planName}. Le forfait sera activé après vérification.`);
                })
                .catch((error) => toast.error(explain(error)))
                .finally(() => setBusy(false));
            }}
          >
            <p className="text-sm text-muted">
              {fcfa(plan.priceFcfa)} pour {plan.durationDays} jours, soit {fcfa(plan.dailyRewardFcfa)} par journée complète.
            </p>
            <SelectField label="Moyen de paiement" value={method} onChange={(event) => setMethod(event.target.value as SubscriptionPayMethod)}>
              {SUBSCRIPTION_PAY_METHODS.filter((id) => id !== "bank" || home.bankTransferDetails).map((id) => (
                <option key={id} value={id}>{methodLabel(id)}</option>
              ))}
            </SelectField>
            {method === "bank" && home.bankTransferDetails ? (
              <div className="rounded-2xl border border-line bg-paper-2 p-4">
                <p className="text-sm font-medium text-ink">Coordonnées bancaires</p>
                <dl className="mt-2 space-y-1 text-sm">
                  <div className="flex justify-between gap-3"><dt>Banque</dt><dd className="text-right">{home.bankTransferDetails.bankName}</dd></div>
                  <div className="flex justify-between gap-3"><dt>Titulaire</dt><dd className="text-right">{home.bankTransferDetails.accountHolder}</dd></div>
                  <div className="flex justify-between gap-3"><dt>Compte / IBAN</dt><dd className="break-all text-right">{home.bankTransferDetails.accountNumber}</dd></div>
                  <div className="flex justify-between gap-3"><dt>Pays</dt><dd className="text-right">{home.bankTransferDetails.country}</dd></div>
                </dl>
                <p className="mt-3 text-sm font-medium">Montant : {fcfa(plan.priceFcfa)}</p>
              </div>
            ) : (
              <div className="rounded-2xl border border-line bg-paper-2 p-4">
                <p className="text-sm font-medium text-ink">1. Composez ce code sur votre téléphone</p>
                <p className="mt-2 break-all rounded-lg bg-surface px-3 py-2 font-mono text-sm text-ink">
                  {method === "mtn" ? `*126*9*671313869*${plan.priceFcfa}#` : `#150*1*1**691794869*${plan.priceFcfa}#`}
                </p>
              </div>
            )}
            <div className="space-y-2">
              <p className="text-sm font-medium text-ink">2. Envoyez la capture du paiement effectué</p>
              <label className="flex min-h-11 cursor-pointer items-center justify-center rounded-lg border border-line bg-surface px-4 py-3 text-center text-sm font-medium text-ink hover:bg-paper-2">
                {proofName || "Choisir une capture d’écran"}
                <input className="sr-only" type="file" accept="image/jpeg,image/png,image/webp" capture="environment" onChange={(event) => readProof(event.target.files?.[0])} />
              </label>
              <p className="text-xs text-subtle">JPG, PNG ou WebP · 2 Mo maximum</p>
              {paymentProof ? <img src={paymentProof} alt="Aperçu de la capture de paiement" className="max-h-48 rounded-xl border border-line object-contain" /> : null}
              {proofError ? <p className="text-sm text-danger">{proofError}</p> : null}
            </div>
            <Button type="submit" className="w-full" disabled={busy || !paymentProof}>
              {busy ? "Envoi en cours…" : "Envoyer le paiement pour vérification"}
            </Button>
          </form>
        ) : null}
      </Modal>
    </div>
  );
}
