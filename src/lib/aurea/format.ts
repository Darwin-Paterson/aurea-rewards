export const PAY_METHODS = ["mtn", "orange", "bank"] as const;
export const SUBSCRIPTION_PAY_METHODS = PAY_METHODS;

export type PayMethod = (typeof PAY_METHODS)[number];
export type SubscriptionPayMethod = (typeof SUBSCRIPTION_PAY_METHODS)[number];

const METHOD_LABEL: Record<string, string> = {
  mtn: "MTN Mobile Money",
  orange: "Orange Money",
  bank: "Virement bancaire",
  wave: "Wave",
  card: "Carte bancaire",
  paypal: "PayPal",
};

export const COUNTRIES = [
  "Côte d'Ivoire",
  "Sénégal",
  "Mali",
  "Burkina Faso",
  "Cameroun",
  "Ghana",
  "Maroc",
  "Tunisie",
  "France",
  "Belgique",
  "Canada",
  "Autre",
];

export function methodLabel(id: string): string {
  return METHOD_LABEL[id] ?? id;
}

type StatusContext = "subscription" | "withdrawal";

const STATUS_LABELS: Record<StatusContext, Readonly<Record<string, string>>> = {
  subscription: {
    pending: "À vérifier",
    active: "Actif",
    expired: "Expiré",
    replaced: "Remplacé",
    rejected: "Refusé",
  },
  withdrawal: {
    pending: "En attente",
    approved: "Versé",
    rejected: "Refusé",
  },
};

export function statusLabel(status: string, context: StatusContext): string {
  return STATUS_LABELS[context][status] ?? status;
}

export function fcfa(amount: number): string {
  return `${new Intl.NumberFormat("fr-FR").format(amount)}\u00a0FCFA`;
}

export function todayInAbidjan(now = new Date()): string {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: "Africa/Abidjan",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(now);
}

export function addDays(iso: string, days: number): string {
  const [year, month, day] = iso.slice(0, 10).split("-").map(Number);
  const date = new Date(Date.UTC(year, month - 1, day));
  date.setUTCDate(date.getUTCDate() + days);
  return date.toISOString().slice(0, 10);
}

export function daysLeft(today: string, endsOn: string): number {
  const start = Date.parse(`${today.slice(0, 10)}T00:00:00Z`);
  const end = Date.parse(`${endsOn.slice(0, 10)}T00:00:00Z`);
  return Math.round((end - start) / 86_400_000) + 1;
}

export function frDate(iso: string): string {
  const [year, month, day] = iso.slice(0, 10).split("-").map(Number);
  if (!year || !month || !day) return iso;
  return new Intl.DateTimeFormat("fr-FR", {
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  }).format(new Date(Date.UTC(year, month - 1, day)));
}

export function frDateTime(value: string): string {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return frDate(value);
  return new Intl.DateTimeFormat("fr-FR", {
    day: "numeric",
    month: "short",
    hour: "2-digit",
    minute: "2-digit",
  }).format(date);
}

export function explain(error: unknown): string {
  const message = error instanceof Error ? error.message : "Action impossible.";
  if (/unauthorized/i.test(message)) return "Connectez-vous pour continuer.";
  if (message.length > 240) return "Action impossible.";
  return message;
}

export function pickFour(ids: number[], day: string): number[] {
  const sorted = [...ids].sort((a, b) => a - b);
  if (sorted.length <= 4) return sorted;
  if (sorted.length >= 120) {
    const dayNumber = Math.floor(Date.parse(`${day}T00:00:00Z`) / 86_400_000);
    const rotationDay = ((dayNumber % 30) + 30) % 30;
    return sorted.slice(rotationDay * 4, rotationDay * 4 + 4);
  }
  let hash = 0;
  for (let i = 0; i < day.length; i += 1)
    hash = (hash * 33 + day.charCodeAt(i)) >>> 0;
  const start = hash % sorted.length;
  return Array.from(
    { length: 4 },
    (_, index) => sorted[(start + index) % sorted.length],
  );
}
