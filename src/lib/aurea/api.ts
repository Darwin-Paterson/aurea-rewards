import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { authMiddleware } from "@/lib/auth/middleware";
import type { Sql } from "@/lib/db";
import {
  addDays,
  daysLeft,
  fcfa,
  frDate,
  pickFour,
  SUBSCRIPTION_PAY_METHODS,
  todayInAbidjan,
} from "@/lib/aurea/format";
import type {
  ActivePlan,
  AdminFinance,
  AdminOverview,
  AdminRating,
  AdminSubscription,
  AdminUser,
  AdminWithdrawal,
  BankTransferDetails,
  Badge,
  HistoryItem,
  HomeData,
  Hotel,
  LandingData,
  LineupData,
  Notif,
  Plan,
  Profile,
  PurchaseResult,
  ReferralSummary,
  RateResult,
  TodayHotel,
  WalletData,
} from "@/lib/aurea/types";

const subscriptionPayMethod = z.enum(SUBSCRIPTION_PAY_METHODS);
const bankTransferDetailsSchema = z.object({
  bankName: z.string().trim().min(2).max(100),
  accountHolder: z.string().trim().min(2).max(120),
  accountNumber: z.string().trim().min(4).max(100),
  country: z.string().trim().min(2).max(80),
});
const withdrawalRequestSchema = z.discriminatedUnion("method", [
  z.object({
    amountFcfa: z.number().int().positive(),
    method: z.enum(["mtn", "orange"]),
    destination: z.string().trim().min(3).max(80),
  }),
  z.object({
    amountFcfa: z.number().int().positive(),
    method: z.literal("bank"),
    bankName: z.string().trim().min(2).max(100),
    accountHolder: z.string().trim().min(2).max(120),
    accountNumber: z.string().trim().min(4).max(100),
  }),
]);

function validate<T>(schema: z.ZodType<T>) {
  return (input: unknown): T => {
    const parsed = schema.safeParse(input);
    if (!parsed.success) throw new Error("Informations invalides.");
    return parsed.data;
  };
}

const CATALOG_REVISION = "western-hotels-30-day-120-v3";
const catalogState = globalThis as typeof globalThis & {
  __aureaCatalogSync__?: Promise<void>;
};
const PAYMENT_SCHEMA_REVISION = "manual-plan-payment-v1";
const paymentSchemaState = globalThis as typeof globalThis & {
  __aureaPaymentSchemaSync__?: Promise<void>;
};
const UNSPLASH_HOTEL_PHOTO_IDS = [
  "photo-1781572725438-ac8c41476752",
  "photo-1551882547-ff40c63fe5fa",
  "photo-1759328257280-28bdb3050be3",
  "photo-1711059985570-4c32ed12a12c",
  "photo-1621293954908-907159247fc8",
  "photo-1578683010236-d716f9a3f461",
  "photo-1618773928121-c32242e63f39",
  "photo-1611892440504-42a792e24d32",
  "photo-1629140727571-9b5c6f6267b4",
  "photo-1778205015308-1ed324aea202",
  "photo-1782890790046-2aefb0b503cb",
  "photo-1631049307264-da0ec9d70304",
  "photo-1765547090903-348b711f0eee",
  "photo-1631049552057-403cdb8f0658",
  "photo-1583847268964-b28dc8f51f92",
  "photo-1758193783649-13371d7fb8dd",
  "photo-1599696848652-f0ff23bc911f",
  "photo-1601000785686-c45240e25f25",
  "photo-1776361984994-089a9df800f6",
  "photo-1573052905904-34ad8c27f0cc",
  "photo-1758448511255-ac2a24a135d7",
  "photo-1562438668-bcf0ca6578f0",
  "photo-1565031491910-e57fac031c41",
  "photo-1758448755981-954afbf60ff7",
  "photo-1590381105924-c72589b9ef3f",
  "photo-1554009975-d74653b879f1",
  "photo-1611048267451-e6ed903d4a38",
  "photo-1660557989688-1564893ccf8c",
  "photo-1625244724120-1fd1d34d00f6",
  "photo-1660557989695-14fac79c086d",
  "photo-1587702068694-a909ef4aa346",
  "photo-1495365200479-c4ed1d35e1aa",
  "photo-1758448500688-3ababa93fd67",
  "photo-1596436889106-be35e843f974",
  "photo-1583953458882-302655b5c376",
  "photo-1652348716053-3447e551dd1f",
  "photo-1671683886944-6478e6c84cbc",
  "photo-1668480441891-3744c25337a3",
  "photo-1603428760740-c0089e3760f2",
  "photo-1725345653429-8b3926cc229c",
  "photo-1627678020092-b3a8ac3e490e",
  "photo-1554647286-f365d7defc2d",
  "photo-1692153142886-9881d0457b82",
  "photo-1693146842813-be42935ecdbd",
  "photo-1536269404660-0a8d4e88bf1b",
  "photo-1692153142713-690838f861e8",
  "photo-1690314749019-2754cc7bfac9",
  "photo-1577784424946-e12c7b211249",
  "photo-1723672833895-e82664c37af2",
  "photo-1549278480-e3fc510d1562",
  "photo-1790013327079-9ac66332a852",
  "photo-1627062474471-dfdcb30a3e60",
  "photo-1776812007501-0db22334460e",
  "photo-1791273624516-cc7b47585856",
  "photo-1791273624377-76e93edc2af9",
  "photo-1723465308831-29da05e011f3",
  "photo-1777498269093-ca9514d210af",
  "photo-1777799338269-c6f17c6a66b0",
  "photo-1667319694403-ed898727f03b",
  "photo-1689962777952-1388595de443",
  "photo-1633667220986-cde0ce2f2d14",
  "photo-1781920351146-0204c873eedc",
  "photo-1758805768368-0e75b108b9f5",
  "photo-1786684937882-e94735ffcfa5",
  "photo-1707867135628-415b325a8c33",
  "photo-1535827841776-24afc1e255ac",
  "photo-1762245832997-d214d359c0d7",
  "photo-1778597578392-cac5ee5113ce",
  "photo-1787429282834-4a0f18d8720d",
  "photo-1670915198844-51975abf6955",
  "photo-1566073771259-6a8506099945",
  "photo-1781456651358-9b627372d6cf",
  "photo-1571896349842-33c89424de2d",
  "photo-1667125094717-47e0ff6d0608",
  "photo-1551016043-06ec2173531b",
  "photo-1606046604972-77cc76aee944",
  "photo-1757840357512-eaeb60d4d353",
  "photo-1468824357306-a439d58ccb1c",
  "photo-1759472659432-3232e42d04d2",
  "photo-1761828122922-5a839ada5b76",
  "photo-1761039265583-9489b4246454",
  "photo-1787069935393-8ab463ee668e",
  "photo-1656533391146-dad89b5a8b40",
  "photo-1592229505726-ca121723b8ef",
  "photo-1584132967334-10e028bd69f7",
  "photo-1649731000184-7ced04998f44",
  "photo-1505576391880-b3f9d713dc4f",
  "photo-1445019980597-93fa8acb246c",
  "photo-1783504560129-7bfaf7df227d",
  "photo-1630587148265-761cbd139043",
  "photo-1523496922380-91d5afba98a3",
  "photo-1783667711521-aaf123ca2f55",
  "photo-1549294413-26f195200c16",
  "photo-1760261131012-f63e216ecdb9",
  "photo-1522255272218-7ac5249be344",
  "photo-1760261799672-2469a6c4c6f3",
  "photo-1551918120-9739cb430c6d",
  "photo-1784704207354-96c29d9e13fc",
  "photo-1759805583291-704d7af07682",
  "photo-1561501900-3701fa6a0864",
  "photo-1770306924605-4ba7075abe7a",
  "photo-1520250497591-112f2f40a3f4",
  "photo-1784407379809-79d04ed0bfff",
  "photo-1604348825621-22800b6ed16d",
  "photo-1582719508461-905c673771fd",
  "photo-1775152928511-a18ed5197827",
  "photo-1623718649591-311775a30c43",
  "photo-1586611292717-f828b167408c",
  "photo-1783323053412-b4eb5eccd79c",
  "photo-1562778612-e1e0cda9915c",
  "photo-1567197427669-a0d3603a3586",
  "photo-1597221336986-7a948756cd3a",
];

async function syncPaymentSchema(sql: Sql): Promise<void> {
  paymentSchemaState.__aureaPaymentSchemaSync__ ??= (async () => {
    const current = await sql<{ value: string }>`
      select value from app_settings where key = 'payment_schema_revision'
    `;
    if (current[0]?.value === PAYMENT_SCHEMA_REVISION) return;

    await sql`alter table subscriptions add column if not exists payment_proof text`;
    await sql`alter table subscriptions drop constraint if exists subscriptions_status_chk`;
    await sql`
      alter table subscriptions add constraint subscriptions_status_chk
      check (status in ('pending', 'active', 'expired', 'replaced', 'rejected'))
    `;
    await sql`
      create index if not exists subscriptions_pending_idx
      on subscriptions (status, id desc) where status = 'pending'
    `;
    await sql`
      insert into app_settings (key, value) values ('payment_schema_revision', ${PAYMENT_SCHEMA_REVISION})
      on conflict (key) do update set value = excluded.value
    `;
  })().catch((error) => {
    paymentSchemaState.__aureaPaymentSchemaSync__ = undefined;
    throw error;
  });
  await paymentSchemaState.__aureaPaymentSchemaSync__;
}

async function syncCatalog(sql: Sql): Promise<void> {
  catalogState.__aureaCatalogSync__ ??= (async () => {
    const current = await sql<{ value: string }>`
      select value from app_settings where key = 'catalog_revision'
    `;
    if (current[0]?.value === CATALOG_REVISION) return;

    const plans = [
      ["basic", "Basic", 4000, 400, 30, "Quatre notes par jour, pour prendre le rythme.", 1],
      [
        "silver",
        "Silver",
        12000,
        1200,
        30,
        "Une récompense plus nette, sans changer l'habitude.",
        2,
      ],
      [
        "gold",
        "Gold",
        30000,
        3000,
        30,
        "Le palier des membres qui notent vraiment chaque jour.",
        3,
      ],
      [
        "platinum",
        "Platinum",
        120000,
        12000,
        30,
        "La récompense la plus haute, trente jours durant.",
        4,
      ],
      [
        "diamond",
        "Diamond",
        600000,
        60000,
        30,
        "Le forfait Diamond, avec 10 % de récompense par jour.",
        5,
      ],
    ] as const;
    const hotels = [
      [
        1,
        "Hôtel Lumière",
        "Paris",
        "France",
        "Façade en pierre claire, cour intérieure paisible et chambres lumineuses à deux pas des galeries du centre.",
      ],
      [
        2,
        "Villa Bellini",
        "Rome",
        "Italie",
        "Terrasse ombragée, jardin de citronniers et salons aux tons chauds dans un quartier historique de Rome.",
      ],
      [
        3,
        "The Waverley",
        "Londres",
        "Royaume-Uni",
        "Adresse élégante dans une maison géorgienne, avec un salon feutré et des chambres ouvertes sur les rues de Londres.",
      ],
      [
        4,
        "Casa Mirador",
        "Barcelone",
        "Espagne",
        "Patio méditerranéen, lignes modernistes et grande terrasse ensoleillée au cœur de Barcelone.",
      ],
      [
        5,
        "The Whitmore",
        "New York",
        "États-Unis",
        "Hôtel urbain aux grandes baies vitrées, lobby animé et vues sur les avenues de Manhattan.",
      ],
      [
        6,
        "Maison Bellecour",
        "Lyon",
        "France",
        "Maison de ville rénovée, cour arborée et chambres sobres près des quais et des tables lyonnaises.",
      ],
      [
        7,
        "Palazzo Riva",
        "Venise",
        "Italie",
        "Palais vénitien restauré, salon aux fresques délicates et fenêtres donnant sur les canaux du quartier.",
      ],
      [
        8,
        "Hotel Alder & Pine",
        "Vancouver",
        "Canada",
        "Bois clair, jardin de conifères et chambres ouvertes sur les montagnes et les toits de Vancouver.",
      ],
    ] as const;
    const destinations = [
      ["Lisbonne", "Portugal"],
      ["Porto", "Portugal"],
      ["Madrid", "Espagne"],
      ["Séville", "Espagne"],
      ["Milan", "Italie"],
      ["Florence", "Italie"],
      ["Édimbourg", "Royaume-Uni"],
      ["Dublin", "Irlande"],
      ["Amsterdam", "Pays-Bas"],
      ["Bruxelles", "Belgique"],
      ["Vienne", "Autriche"],
      ["Prague", "Tchéquie"],
      ["Zurich", "Suisse"],
      ["Genève", "Suisse"],
      ["Munich", "Allemagne"],
      ["Berlin", "Allemagne"],
      ["Copenhague", "Danemark"],
      ["Stockholm", "Suède"],
      ["Oslo", "Norvège"],
      ["Athènes", "Grèce"],
      ["Istanbul", "Turquie"],
      ["Montréal", "Canada"],
      ["Toronto", "Canada"],
      ["San Francisco", "États-Unis"],
      ["Chicago", "États-Unis"],
      ["La Nouvelle-Orléans", "États-Unis"],
      ["Miami", "États-Unis"],
      ["Bruges", "Belgique"],
    ] as const;
    const hotelBrands = [
      "Aurelia Grand",
      "Maison Serein",
      "Villa Horizon",
      "The Westbury",
    ] as const;
    const additionalHotels = UNSPLASH_HOTEL_PHOTO_IDS.map((photoId, index) => {
      const [city, country] = destinations[Math.floor(index / hotelBrands.length)];
      return [
        `${hotelBrands[index % hotelBrands.length]} ${city}`,
        city,
        country,
        "",
        `https://images.unsplash.com/${photoId}?auto=format&fit=crop&w=1200&q=80`,
      ] as const;
    });
    if (additionalHotels.length !== 112) {
      throw new Error("Le catalogue doit contenir exactement 112 nouvelles photos.");
    }
    const additionalHotelRows = additionalHotels
      .map((_, index) => {
        const offset = index * 5;
        return `($${offset + 1}, $${offset + 2}, $${offset + 3}, $${offset + 4}, $${offset + 5})`;
      })
      .join(", ");
    const additionalHotelValues = additionalHotels.flatMap((hotel) => [...hotel]);

    await sql`
      create unique index if not exists hotels_unsplash_photo_uq
      on hotels (image_url) where image_url like 'https://images.unsplash.com/photo-%'
    `;
    await Promise.all([
      ...plans.map(([id, name, price, reward, duration, blurb, sortOrder]) =>
        sql.query(
          `insert into plans (id, name, price_fcfa, daily_reward_fcfa, duration_days, blurb, sort_order, active)
         values ($1, $2, $3, $4, $5, $6, $7, true)
         on conflict (id) do update set name = excluded.name, price_fcfa = excluded.price_fcfa,
           daily_reward_fcfa = excluded.daily_reward_fcfa, duration_days = excluded.duration_days,
           blurb = excluded.blurb, sort_order = excluded.sort_order`,
          [id, name, price, reward, duration, blurb, sortOrder],
        ),
      ),
      ...hotels.map(([id, name, city, country, description]) =>
        sql.query(
          "update hotels set name = $2, city = $3, country = $4, description = $5 where id = $1",
          [id, name, city, country, description],
        ),
      ),
      sql.query("update hotels set description = '' where description like $1", [
        "Hôtel fictif à %",
      ]),
      sql.query(
        `insert into hotels (name, city, country, description, image_url)
         values ${additionalHotelRows}
         on conflict do nothing`,
        additionalHotelValues,
      ),
    ]);
    await sql`
      insert into app_settings (key, value) values ('catalog_revision', ${CATALOG_REVISION})
      on conflict (key) do update set value = excluded.value
    `;
  })().catch((error) => {
    catalogState.__aureaCatalogSync__ = undefined;
    throw error;
  });
  await catalogState.__aureaCatalogSync__;
}

async function db(): Promise<Sql> {
  const { getSql } = await import("@/lib/db");
  const sql = await getSql();
  await syncPaymentSchema(sql);
  await syncCatalog(sql);
  return sql;
}

async function canUseLocalAdminPassword(): Promise<boolean> {
  if (process.env.NODE_ENV === "production") return false;
  const { getRequest } = await import("@tanstack/react-start/server");
  const request = getRequest();
  if (!request) return false;
  try {
    const hostname = new URL(request.url).hostname.toLowerCase();
    return (
      hostname === "localhost" ||
      hostname === "127.0.0.1" ||
      hostname === "[::1]" ||
      hostname === "::1"
    );
  } catch {
    return false;
  }
}

function asInt(value: unknown): number {
  const number = typeof value === "number" ? value : Number(value);
  return Number.isFinite(number) ? number : 0;
}

function asBool(value: unknown): boolean {
  return value === true || value === "t" || value === "true" || value === 1;
}

function isUnique(error: unknown): boolean {
  if (typeof error === "object" && error !== null && "code" in error) {
    if ((error as { code?: string }).code === "23505") return true;
  }
  const message = error instanceof Error ? error.message : String(error);
  return /unique|duplicate key/i.test(message);
}

function cleanImage(url: string): string {
  const value = url.trim();
  if (value.startsWith("/")) {
    if (value.startsWith("//") || value.includes("..") || value.includes("\\")) {
      throw new Error("Image invalide.");
    }
    return value;
  }
  let parsed: URL;
  try {
    parsed = new URL(value);
  } catch {
    throw new Error("Image invalide.");
  }
  if (parsed.protocol !== "https:" && parsed.protocol !== "http:") {
    throw new Error("Image invalide.");
  }
  return parsed.toString();
}

type HotelRow = {
  id: number;
  name: string;
  city: string;
  country: string;
  description: string;
  image_url: string;
  active: boolean;
};

type PlanRow = {
  id: string;
  name: string;
  price_fcfa: number;
  daily_reward_fcfa: number;
  duration_days: number;
  blurb: string;
  sort_order: number;
  active: boolean;
};

type ActorRow = {
  user_id: string;
  display_name: string;
  photo_url: string | null;
  country: string;
  role: string;
  banned: boolean;
  balance_fcfa: number;
  member_since: string;
  email: string;
  email_verified: boolean;
};

function mapHotel(row: HotelRow): Hotel {
  return {
    id: asInt(row.id),
    name: row.name,
    city: row.city,
    country: row.country,
    description: row.description,
    imageUrl: row.image_url,
    active: asBool(row.active),
  };
}

function mapPlan(row: PlanRow): Plan {
  return {
    id: row.id,
    name: row.name,
    priceFcfa: asInt(row.price_fcfa),
    dailyRewardFcfa: asInt(row.daily_reward_fcfa),
    durationDays: asInt(row.duration_days),
    blurb: row.blurb,
    sortOrder: asInt(row.sort_order),
    active: asBool(row.active),
  };
}

function mapProfile(row: ActorRow): Profile {
  return {
    userId: row.user_id,
    displayName: row.display_name,
    email: row.email,
    photoUrl: row.photo_url,
    country: row.country,
    role: row.role === "admin" ? "admin" : "user",
    balanceFcfa: asInt(row.balance_fcfa),
    memberSince: String(row.member_since).slice(0, 10),
  };
}

async function fetchActor(sql: Sql, userId: string): Promise<ActorRow | null> {
  const rows = await sql<ActorRow>`
    select p.user_id, p.display_name, coalesce(p.photo_url, u.image) as photo_url,
           p.country, p.role, p.banned, p.balance_fcfa,
           to_char(p.created_at at time zone 'UTC', 'YYYY-MM-DD') as member_since,
           u.email, u."emailVerified" as email_verified
    from profiles p
    join "user" u on u.id = p.user_id
    where p.user_id = ${userId}
  `;
  return rows[0] ?? null;
}

async function ensureProfile(userId: string): Promise<Profile> {
  const sql = await db();
  const localPasswordAdmin = await canUseLocalAdminPassword();
  let row = await fetchActor(sql, userId);
  if (!row) {
    const auth = await sql<{
      name: string;
      image: string | null;
      email: string;
      email_verified: boolean;
    }>`
      select name, image, email, "emailVerified" as email_verified from "user" where id = ${userId}
    `;
    if (!auth[0]) throw new Error("Session introuvable.");
    const { getAdminEmail } = await import("@/lib/aurea/admin-config.server");
    const adminEmail = getAdminEmail();
    const matchesAdmin = adminEmail && auth[0].email.trim().toLowerCase() === adminEmail;
    const role = matchesAdmin && (auth[0].email_verified || localPasswordAdmin) ? "admin" : "user";
    await sql`
      insert into profiles (user_id, display_name, photo_url, role)
      values (${userId}, ${auth[0].name || "Membre"}, ${auth[0].image}, ${role})
      on conflict (user_id) do nothing
    `;
    row = await fetchActor(sql, userId);
  }
  if (!row) throw new Error("Profil introuvable.");
  if (asBool(row.banned)) throw new Error("Ce compte est suspendu.");
  const { getAdminEmail } = await import("@/lib/aurea/admin-config.server");
  const adminEmail = getAdminEmail();
  const shouldBeAdmin =
    row.email.trim().toLowerCase() === adminEmail &&
    (asBool(row.email_verified) || localPasswordAdmin);
  const expectedRole = shouldBeAdmin ? "admin" : "user";
  if (row.role !== expectedRole) {
    await sql`update profiles set role = ${expectedRole} where user_id = ${userId}`;
    row.role = expectedRole;
  }
  return mapProfile(row);
}

async function ensureReferralCode(sql: Sql, userId: string): Promise<string> {
  const readCode = () => sql<{ referral_code: string | null }>`
    select referral_code from profiles where user_id = ${userId}
  `;
  let rows = await readCode();
  if (!rows[0]) throw new Error("Profil introuvable.");
  if (rows[0].referral_code) return rows[0].referral_code;

  const { randomBytes } = await import("node:crypto");
  for (let attempt = 0; attempt < 8; attempt += 1) {
    const code = randomBytes(6).toString("hex").toUpperCase();
    try {
      rows = await sql<{ referral_code: string }>`
        update profiles set referral_code = ${code}
        where user_id = ${userId} and referral_code is null
        returning referral_code
      `;
      if (rows[0]?.referral_code) return rows[0].referral_code;
    } catch (error) {
      if (!isUnique(error)) throw error;
    }
    rows = await readCode();
    if (rows[0]?.referral_code) return rows[0].referral_code;
  }
  throw new Error("Impossible de créer votre code de parrainage.");
}

async function requireAdmin(userId: string): Promise<Profile> {
  const profile = await ensureProfile(userId);
  if (profile.role !== "admin") throw new Error("Réservé aux administrateurs.");
  return profile;
}

async function listPlans(sql: Sql): Promise<Plan[]> {
  const rows = await sql<PlanRow>`
    select id, name, price_fcfa, daily_reward_fcfa, duration_days, blurb, sort_order, active
    from plans order by sort_order, id
  `;
  return rows.map(mapPlan);
}

async function readMin(sql: Sql): Promise<number> {
  const rows = await sql<{ value: string }>`
    select value from app_settings where key = 'min_withdrawal'
  `;
  const amount = Number(rows[0]?.value ?? 2000);
  return Number.isFinite(amount) ? amount : 2000;
}

async function getWithdrawalEligibility(
  sql: Sql,
  userId: string,
): Promise<{ approvedWithdrawalCount: number; referredCount: number }> {
  const rows = await sql<{
    approved_withdrawal_count: number;
    referred_count: number;
  }>`
    select
      (select count(*)::int from withdrawals
       where user_id = ${userId} and status = 'approved') as approved_withdrawal_count,
      (select count(distinct referred_user_id)::int from referrals
       where referrer_user_id = ${userId}) as referred_count
  `;
  return {
    approvedWithdrawalCount: asInt(rows[0]?.approved_withdrawal_count),
    referredCount: asInt(rows[0]?.referred_count),
  };
}

async function readBankTransferDetails(sql: Sql): Promise<BankTransferDetails | null> {
  const rows = await sql<{ value: string }>`
    select value from app_settings where key = 'bank_transfer_details'
  `;
  if (!rows[0]) return null;

  let value: unknown;
  try {
    value = JSON.parse(rows[0].value) as unknown;
  } catch {
    return null;
  }
  const parsed = bankTransferDetailsSchema.safeParse(value);
  return parsed.success ? parsed.data : null;
}

function parseIds(value: string): number[] {
  const ids = value
    .split(",")
    .map((part) => Number(part.trim()))
    .filter((id) => Number.isInteger(id) && id > 0);
  return [...new Set(ids)];
}

function previouslyUsedHotelIds(
  activeIds: number[],
  today: string,
  savedByDay: Map<string, string>,
): Set<number> {
  const active = new Set(activeIds);
  const used = new Set<number>();
  for (let offset = 29; offset >= 1; offset -= 1) {
    const day = addDays(today, -offset);
    const saved = savedByDay.get(day);
    const ids = saved ? parseIds(saved) : pickFour(activeIds, day);
    for (const id of ids) {
      if (active.has(id)) used.add(id);
    }
  }
  return used;
}

async function lineupHotels(
  sql: Sql,
  today: string,
): Promise<{ hotels: Hotel[]; manual: boolean }> {
  const rows = await sql<HotelRow>`
    select id, name, city, country, description, image_url, active
    from hotels order by id
  `;
  const active = rows.filter((row) => asBool(row.active)).map(mapHotel);
  const activeIds = active.map((hotel) => hotel.id);
  const scheduleRows = await sql<{ day: string; hotel_ids: string }>`
    select day::text as day, hotel_ids from daily_lineup
    where day >= ${addDays(today, -29)}::date and day <= ${today}::date
  `;
  const savedByDay = new Map(
    scheduleRows.map((row) => [String(row.day).slice(0, 10), row.hotel_ids]),
  );
  const byId = new Map(active.map((hotel) => [hotel.id, hotel]));
  const savedToday = savedByDay.get(today);

  if (activeIds.length >= 120) {
    const used = previouslyUsedHotelIds(activeIds, today, savedByDay);
    if (savedToday) {
      const picked = parseIds(savedToday)
        .filter((id) => !used.has(id))
        .map((id) => byId.get(id))
        .filter((hotel): hotel is Hotel => Boolean(hotel));
      if (picked.length === 4) return { hotels: picked, manual: true };
    }
    const available = [...activeIds].sort((a, b) => a - b).filter((id) => !used.has(id));
    const ids = available.length >= 4 ? available.slice(0, 4) : pickFour(activeIds, today);
    return {
      hotels: ids.map((id) => byId.get(id)).filter((hotel): hotel is Hotel => Boolean(hotel)),
      manual: false,
    };
  }

  if (savedToday) {
    const picked = parseIds(savedToday)
      .map((id) => byId.get(id))
      .filter((hotel): hotel is Hotel => Boolean(hotel));
    if (picked.length) return { hotels: picked, manual: true };
  }

  const ids = pickFour(
    active.map((hotel) => hotel.id),
    today,
  );
  return {
    hotels: ids.map((id) => byId.get(id)).filter((hotel): hotel is Hotel => Boolean(hotel)),
    manual: false,
  };
}

async function currentPlan(sql: Sql, userId: string, today: string): Promise<ActivePlan | null> {
  await sql`
    update subscriptions set status = 'expired'
    where user_id = ${userId} and status = 'active' and ends_on < ${today}::date
  `;
  const rows = await sql<{
    plan_id: string;
    starts_on: string;
    ends_on: string;
    method: string;
    name: string;
    daily_reward_fcfa: number;
    price_fcfa: number;
  }>`
    select s.plan_id, s.starts_on::text as starts_on, s.ends_on::text as ends_on, s.method,
           p.name, p.daily_reward_fcfa, p.price_fcfa
    from subscriptions s
    join plans p on p.id = s.plan_id
    where s.user_id = ${userId} and s.status = 'active' and s.ends_on >= ${today}::date
    order by s.id desc
    limit 1
  `;
  const row = rows[0];
  if (!row) return null;
  return {
    planId: row.plan_id,
    name: row.name,
    dailyRewardFcfa: asInt(row.daily_reward_fcfa),
    priceFcfa: asInt(row.price_fcfa),
    startsOn: String(row.starts_on).slice(0, 10),
    endsOn: String(row.ends_on).slice(0, 10),
    daysLeft: daysLeft(today, String(row.ends_on)),
    method: row.method,
  };
}

async function notify(sql: Sql, userId: string, kind: string, title: string, body: string) {
  await sql`
    insert into notifications (user_id, kind, title, body)
    values (${userId}, ${kind}, ${title}, ${body})
    on conflict (user_id, kind) where kind is not null do nothing
  `;
}

async function maybeGrant(
  sql: Sql,
  userId: string,
  today: string,
  lineupIds: number[],
  rewardFcfa: number | null,
): Promise<{ amount: number | null; granted: boolean }> {
  const existing = await sql<{ amount_fcfa: number }>`
    select amount_fcfa from rewards where user_id = ${userId} and day = ${today}::date
  `;
  if (existing[0]) return { amount: asInt(existing[0].amount_fcfa), granted: false };
  if (!rewardFcfa || lineupIds.length === 0) return { amount: null, granted: false };
  const rated = await sql<{ hotel_id: number }>`
    select hotel_id from ratings where user_id = ${userId} and day = ${today}::date
  `;
  const have = new Set(rated.map((row) => asInt(row.hotel_id)));
  if (!lineupIds.every((id) => have.has(id))) return { amount: null, granted: false };
  const inserted = await sql<{ amount_fcfa: number }>`
    insert into rewards (user_id, day, amount_fcfa)
    values (${userId}, ${today}::date, ${rewardFcfa})
    on conflict (user_id, day) do nothing
    returning amount_fcfa
  `;
  if (!inserted[0]) {
    const again = await sql<{ amount_fcfa: number }>`
      select amount_fcfa from rewards where user_id = ${userId} and day = ${today}::date
    `;
    return {
      amount: again[0] ? asInt(again[0].amount_fcfa) : null,
      granted: false,
    };
  }
  await sql`
    update profiles set balance_fcfa = balance_fcfa + ${rewardFcfa} where user_id = ${userId}
  `;
  await notify(
    sql,
    userId,
    `reward-${today}`,
    "Récompense du jour",
    `${rewardFcfa.toLocaleString("fr-FR")} FCFA ont été ajoutés à votre solde.`,
  );
  return { amount: rewardFcfa, granted: true };
}

function streakOf(days: string[], today: string): number {
  const set = new Set(days.map((day) => day.slice(0, 10)));
  let cursor = set.has(today) ? today : addDays(today, -1);
  let count = 0;
  while (set.has(cursor)) {
    count += 1;
    cursor = addDays(cursor, -1);
  }
  return count;
}

function badgesFor(ratings: number, rewardDays: number, streak: number): Badge[] {
  return [
    {
      id: "first",
      name: "Première étoile",
      detail: "Publier un premier avis",
      earned: ratings >= 1,
    },
    {
      id: "week",
      name: "Semaine pleine",
      detail: "Sept jours de récompense d'affilée",
      earned: streak >= 7,
    },
    {
      id: "pro",
      name: "Rater Pro",
      detail: "Vingt avis publiés",
      earned: ratings >= 20,
    },
    {
      id: "ambassador",
      name: "Ambassadeur",
      detail: "Trente récompenses encaissées",
      earned: rewardDays >= 30,
    },
  ];
}

export const getLanding = createServerFn({ method: "GET" }).handler(
  async (): Promise<LandingData> => {
    const sql = await db();
    const today = todayInAbidjan();
    const plans = (await listPlans(sql)).filter((plan) => plan.active);
    const { hotels } = await lineupHotels(sql, today);
    return { today, plans, hotels };
  },
);

export const getHome = createServerFn({ method: "GET" })
  .middleware([authMiddleware])
  .handler(async ({ context }): Promise<HomeData> => {
    const profile = await ensureProfile(context.userId);
    const sql = await db();
    const today = todayInAbidjan();
    const plans = (await listPlans(sql)).filter((plan) => plan.active);
    const plan = await currentPlan(sql, context.userId, today);
    const { hotels: lineup } = await lineupHotels(sql, today);
    if (plan && plan.daysLeft <= 3) {
      await notify(
        sql,
        context.userId,
        `expiry-${plan.endsOn}`,
        "Forfait bientôt terminé",
        `Votre forfait ${plan.name} se termine le ${frDate(plan.endsOn)}.`,
      );
    }
    const grant = await maybeGrant(
      sql,
      context.userId,
      today,
      lineup.map((hotel) => hotel.id),
      plan?.dailyRewardFcfa ?? null,
    );
    const fresh = (await fetchActor(sql, context.userId)) ?? null;
    const ratingRows = await sql<{
      hotel_id: number;
      stars: number;
      comment: string | null;
    }>`
      select hotel_id, stars, comment from ratings
      where user_id = ${context.userId} and day = ${today}::date
    `;
    const byHotel = new Map(ratingRows.map((row) => [asInt(row.hotel_id), row]));
    const hotels: TodayHotel[] = lineup.map((hotel) => {
      const rating = byHotel.get(hotel.id);
      return {
        ...hotel,
        stars: rating ? asInt(rating.stars) : null,
        comment: rating?.comment ?? null,
      };
    });
    const ratedCount = hotels.filter((hotel) => hotel.stars != null).length;
    const noteRows = await sql<{
      id: number;
      title: string;
      body: string;
      read: boolean;
      created_at: string;
    }>`
      select id, title, body, read,
             to_char(created_at at time zone 'UTC', 'YYYY-MM-DD"T"HH24:MI:SS"Z"') as created_at
      from notifications where user_id = ${context.userId}
      order by id desc limit 12
    `;
    const unreadRows = await sql<{ n: number }>`
      select count(*)::int as n from notifications where user_id = ${context.userId} and read = false
    `;
    const totalRows = await sql<{ n: number }>`
      select count(*)::int as n from ratings where user_id = ${context.userId}
    `;
    const rewardRows = await sql<{ day: string; earned: number }>`
      select day::text as day, coalesce(sum(amount_fcfa), 0)::int as earned
      from rewards where user_id = ${context.userId}
      group by day order by day
    `;
    const notifications: Notif[] = noteRows.map((row) => ({
      id: asInt(row.id),
      title: row.title,
      body: row.body,
      read: asBool(row.read),
      createdAt: row.created_at,
    }));
    const rewardDays = rewardRows.map((row) => String(row.day).slice(0, 10));
    const streak = streakOf(rewardDays, today);
    const ratings = asInt(totalRows[0]?.n);
    return {
      profile: fresh ? mapProfile(fresh) : profile,
      plan,
      today,
      hotels,
      ratedCount,
      rewardFcfa: grant.amount,
      plans,
      notifications,
      unread: asInt(unreadRows[0]?.n),
      minWithdrawal: await readMin(sql),
      bankTransferDetails: await readBankTransferDetails(sql),
      badges: badgesFor(ratings, rewardDays.length, streak),
      streak,
      totals: {
        ratings,
        earnedFcfa: rewardRows.reduce((sum, row) => sum + asInt(row.earned), 0),
      },
    };
  });

export const rateHotel = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator(
    validate(
      z.object({
        hotelId: z.number().int().positive(),
        stars: z.number().int().min(1).max(5),
        comment: z.string().max(400).optional(),
      }),
    ),
  )
  .handler(async ({ context, data }): Promise<RateResult> => {
    await ensureProfile(context.userId);
    const sql = await db();
    const today = todayInAbidjan();
    const plan = await currentPlan(sql, context.userId, today);
    if (!plan) throw new Error("Souscrivez un forfait pour noter les hôtels du jour.");
    const { hotels } = await lineupHotels(sql, today);
    if (!hotels.some((hotel) => hotel.id === data.hotelId)) {
      throw new Error("Cet hôtel ne fait pas partie de la sélection du jour.");
    }
    const comment = data.comment?.trim() ?? "";
    try {
      await sql`
        insert into ratings (user_id, hotel_id, day, stars, comment)
        values (
          ${context.userId},
          ${data.hotelId},
          ${today}::date,
          ${data.stars},
          ${comment.length ? comment : null}
        )
      `;
    } catch (error) {
      if (isUnique(error)) throw new Error("Vous avez déjà noté cet hôtel aujourd'hui.");
      throw error;
    }
    const grant = await maybeGrant(
      sql,
      context.userId,
      today,
      hotels.map((hotel) => hotel.id),
      plan.dailyRewardFcfa,
    );
    const ratedRows = await sql<{ hotel_id: number }>`
      select hotel_id from ratings
      where user_id = ${context.userId} and day = ${today}::date
    `;
    const lineup = new Set(hotels.map((hotel) => hotel.id));
    return {
      granted: grant.granted,
      rewardFcfa: grant.amount,
      ratedCount: ratedRows.filter((row) => lineup.has(asInt(row.hotel_id))).length,
    };
  });

export const purchasePlan = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator(
    validate(
      z.object({
        planId: z.string().min(1).max(40),
        method: subscriptionPayMethod,
        paymentProof: z
          .string()
          .min(40)
          .max(2_800_000)
          .regex(/^data:image\/(png|jpeg|webp);base64,/),
      }),
    ),
  )
  .handler(async ({ context, data }): Promise<PurchaseResult> => {
    await ensureProfile(context.userId);
    const sql = await db();
    const plans = await listPlans(sql);
    const plan = plans.find((item) => item.id === data.planId && item.active);
    if (!plan) throw new Error("Ce forfait n'est plus disponible.");
    if (data.method === "bank" && !(await readBankTransferDetails(sql))) {
      throw new Error("Le virement bancaire n'est pas encore configuré.");
    }
    const today = todayInAbidjan();
    const endsOn = addDays(today, plan.durationDays - 1);
    await sql`
      insert into subscriptions (user_id, plan_id, starts_on, ends_on, amount_fcfa, method, destination, status, payment_proof)
      values (
        ${context.userId}, ${plan.id}, ${today}::date, ${endsOn}::date,
        ${plan.priceFcfa}, ${data.method}, ${data.method === "mtn" ? "671313869" : data.method === "orange" ? "689000684" : "bank-transfer"}, 'pending', ${data.paymentProof}
      )
    `;
    await notify(
      sql,
      context.userId,
      `plan-pending-${today}-${plan.id}`,
      "Paiement à vérifier",
      `Votre demande pour le forfait ${plan.name} attend la vérification de la capture. Le forfait sera activé après validation.`,
    );
    return { planName: plan.name, status: "pending" };
  });

export const adminReviewSubscription = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator(
    validate(
      z.object({
        id: z.number().int().positive(),
        decision: z.enum(["approved", "rejected"]),
      }),
    ),
  )
  .handler(async ({ context, data }) => {
    await requireAdmin(context.userId);
    const sql = await db();
    const today = todayInAbidjan();
    if (data.decision === "rejected") {
      const rows = await sql<{ user_id: string; plan_id: string }>`
        update subscriptions set status = 'rejected'
        where id = ${data.id} and status = 'pending'
        returning user_id, plan_id
      `;
      const row = rows[0];
      if (!row) throw new Error("Cette demande a déjà été traitée.");
      const planRows = await sql<{
        name: string;
      }>`select name from plans where id = ${row.plan_id}`;
      const planName = planRows[0]?.name ?? "votre forfait";
      await notify(
        sql,
        row.user_id,
        `plan-rejected-${data.id}`,
        "Paiement refusé",
        `La capture de paiement pour ${planName} n'a pas été validée. Contactez le support avant de refaire un paiement.`,
      );
      return { status: "rejected" as const };
    }

    const rows = await sql<{
      id: number;
      user_id: string;
      plan_id: string;
      ends_on: string;
      referrer_user_id: string | null;
      referral_amount_fcfa: number | null;
    }>`
      with target as (
        select s.id, s.user_id, p.duration_days
        from subscriptions s join plans p on p.id = s.plan_id
        where s.id = ${data.id} and s.status = 'pending'
      ), replaced as (
        update subscriptions old set status = 'replaced'
        from target t where old.user_id = t.user_id and old.status = 'active'
        returning old.id
      ), activated as (
        update subscriptions s
        set status = 'active', starts_on = ${today}::date,
            ends_on = ${today}::date + (t.duration_days - 1)
        from target t cross join (select count(*) from replaced) applied
        where s.id = t.id and s.status = 'pending'
        returning s.id, s.user_id, s.plan_id, s.ends_on::text as ends_on, s.amount_fcfa
      ), commission as (
        insert into referral_commissions (
          subscription_id, referrer_user_id, referred_user_id,
          subscription_amount_fcfa, commission_fcfa
        )
        select a.id, r.referrer_user_id, a.user_id, a.amount_fcfa,
               (a.amount_fcfa * 20 / 100)::integer
        from activated a join referrals r on r.referred_user_id = a.user_id
        on conflict (subscription_id) do nothing
        returning subscription_id, referrer_user_id, commission_fcfa
      ), credited as (
        update profiles p set balance_fcfa = p.balance_fcfa + c.commission_fcfa
        from commission c where p.user_id = c.referrer_user_id
        returning c.subscription_id, c.referrer_user_id, c.commission_fcfa
      )
      select a.id, a.user_id, a.plan_id, a.ends_on,
             credited.referrer_user_id,
             credited.commission_fcfa as referral_amount_fcfa
      from activated a left join credited on credited.subscription_id = a.id
    `;
    const row = rows[0];
    if (!row) throw new Error("Cette demande a déjà été traitée.");
    const planRows = await sql<{
      name: string;
    }>`select name from plans where id = ${row.plan_id}`;
    const planName = planRows[0]?.name ?? "Votre forfait";
    await notify(
      sql,
      row.user_id,
      `plan-approved-${data.id}`,
      "Forfait activé",
      `${planName} est actif jusqu'au ${frDate(row.ends_on)}.`,
    );
    const commission = asInt(row.referral_amount_fcfa);
    if (row.referrer_user_id && commission > 0) {
      await notify(
        sql,
        row.referrer_user_id,
        `referral-commission-${data.id}`,
        "Bonus de parrainage reçu",
        `Un forfait validé par votre filleul vous rapporte ${fcfa(commission)}. La somme a été ajoutée à votre solde.`,
      );
    }
    return { status: "active" as const, endsOn: row.ends_on };
  });

export const getReferralSummary = createServerFn({ method: "GET" })
  .middleware([authMiddleware])
  .handler(async ({ context }): Promise<ReferralSummary> => {
    await ensureProfile(context.userId);
    const sql = await db();
    const code = await ensureReferralCode(sql, context.userId);
    const rows = await sql<{ referred_count: number; earned_fcfa: number }>`
      select count(distinct r.referred_user_id)::int as referred_count,
             coalesce(sum(c.commission_fcfa), 0)::int as earned_fcfa
      from referrals r
      left join referral_commissions c on c.referred_user_id = r.referred_user_id
      where r.referrer_user_id = ${context.userId}
    `;
    return {
      code,
      referredCount: asInt(rows[0]?.referred_count),
      earnedFcfa: asInt(rows[0]?.earned_fcfa),
    };
  });

export const validateReferralCode = createServerFn({ method: "GET" })
  .validator(validate(z.object({ code: z.string().trim().min(1).max(20) })))
  .handler(async ({ data }) => {
    const code = data.code.toUpperCase();
    if (!/^[A-F0-9]{12}$/.test(code)) return { valid: false };
    const sql = await db();
    const rows = await sql<{ user_id: string }>`
      select user_id from profiles where referral_code = ${code} limit 1
    `;
    return { valid: rows.length === 1 };
  });

export const attachReferral = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator(validate(z.object({ code: z.string().trim().min(1).max(20) })))
  .handler(async ({ context, data }) => {
    const code = data.code.toUpperCase();
    if (!/^[A-F0-9]{12}$/.test(code)) throw new Error("Code de parrainage invalide.");
    const sql = await db();
    const inviterRows = await sql<{ user_id: string }>`
      select user_id from profiles where referral_code = ${code} limit 1
    `;
    const inviter = inviterRows[0];
    if (!inviter) throw new Error("Ce code de parrainage n'existe pas.");
    if (inviter.user_id === context.userId)
      throw new Error("Vous ne pouvez pas utiliser votre propre code.");

    const existing = await sql<{ referrer_user_id: string }>`
      select referrer_user_id from referrals where referred_user_id = ${context.userId}
    `;
    if (existing[0]) {
      if (existing[0].referrer_user_id === inviter.user_id) return { attached: true };
      throw new Error("Un parrain est déjà associé à ce compte.");
    }

    const userRows = await sql<{ created_at: string }>`
      select "createdAt"::text as created_at from "user" where id = ${context.userId}
    `;
    const createdAt = Date.parse(userRows[0]?.created_at ?? "");
    if (!Number.isFinite(createdAt) || Date.now() - createdAt > 60 * 60 * 1000) {
      throw new Error("Le code doit être associé lors de la création du compte.");
    }

    await ensureProfile(context.userId);
    const linked = await sql<{ referred_user_id: string }>`
      insert into referrals (referred_user_id, referrer_user_id, referral_code)
      values (${context.userId}, ${inviter.user_id}, ${code})
      on conflict (referred_user_id) do nothing
      returning referred_user_id
    `;
    if (!linked[0]) throw new Error("Un parrain est déjà associé à ce compte.");
    return { attached: true };
  });

export const updateProfile = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator(
    validate(
      z.object({
        displayName: z.string().min(2).max(60),
        country: z.string().min(2).max(60),
        photoUrl: z.string().max(500).optional(),
      }),
    ),
  )
  .handler(async ({ context, data }): Promise<Profile> => {
    await ensureProfile(context.userId);
    const sql = await db();
    const photo = data.photoUrl?.trim() ?? "";
    const photoUrl = photo ? cleanImage(photo) : null;
    await sql`
      update profiles
      set display_name = ${data.displayName.trim()},
          country = ${data.country.trim()},
          photo_url = ${photoUrl}
      where user_id = ${context.userId}
    `;
    const row = await fetchActor(sql, context.userId);
    if (!row) throw new Error("Profil introuvable.");
    return mapProfile(row);
  });

export const requestWithdrawal = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator(validate(withdrawalRequestSchema))
  .handler(async ({ context, data }) => {
    await ensureProfile(context.userId);
    const sql = await db();
    const minimum = await readMin(sql);
    if (data.amountFcfa < minimum) {
      throw new Error(`Le seuil de retrait est de ${minimum.toLocaleString("fr-FR")} FCFA.`);
    }
    const withdrawalEligibility = await getWithdrawalEligibility(sql, context.userId);
    if (
      withdrawalEligibility.approvedWithdrawalCount >= 2 &&
      withdrawalEligibility.referredCount < 1
    ) {
      throw new Error(
        "Après deux retraits validés, vous devez parrainer au moins une personne avant d’en demander un autre. Partagez votre lien de parrainage depuis votre profil et demandez à cette personne de créer son compte avec ce lien.",
      );
    }
    const destination =
      data.method === "bank"
        ? `Titulaire : ${data.accountHolder} · Banque : ${data.bankName} · Compte/IBAN : ${data.accountNumber}`
        : data.destination;
    const rows = await sql<{ id: number }>`
      with debited as (
        update profiles
        set balance_fcfa = balance_fcfa - ${data.amountFcfa}
        where user_id = ${context.userId} and balance_fcfa >= ${data.amountFcfa}
        returning user_id
      ),
      created as (
        insert into withdrawals (user_id, amount_fcfa, method, destination)
        select user_id, ${data.amountFcfa}, ${data.method}, ${destination}
        from debited
        returning id, user_id
      ),
      member_notification as (
        insert into notifications (user_id, kind, title, body)
        select user_id, 'withdraw-' || id::text, 'Retrait demandé',
               'Votre demande est en attente de validation.'
        from created
        on conflict (user_id, kind) where kind is not null do nothing
        returning id
      ),
      admin_notification as (
        insert into notifications (user_id, kind, title, body)
        select admin.user_id, 'wd-admin-' || created.id::text, 'Retrait à valider',
               ${`${data.amountFcfa} FCFA en attente.`}
        from profiles admin cross join created
        where admin.role = 'admin'
        on conflict (user_id, kind) where kind is not null do nothing
        returning id
      )
      select id from created
    `;
    if (!rows[0]) throw new Error("Solde insuffisant.");
    const id = asInt(rows[0].id);
    return { id };
  });

export const getHistory = createServerFn({ method: "GET" })
  .middleware([authMiddleware])
  .handler(async ({ context }): Promise<HistoryItem[]> => {
    await ensureProfile(context.userId);
    const sql = await db();
    const rows = await sql<{
      id: number;
      day: string;
      stars: number;
      comment: string | null;
      name: string;
      city: string;
      country: string;
      image_url: string;
    }>`
      select r.id, r.day::text as day, r.stars, r.comment,
             h.name, h.city, h.country, h.image_url
      from ratings r
      join hotels h on h.id = r.hotel_id
      where r.user_id = ${context.userId}
      order by r.day desc, r.id desc
      limit 80
    `;
    return rows.map((row) => ({
      id: asInt(row.id),
      day: String(row.day).slice(0, 10),
      stars: asInt(row.stars),
      comment: row.comment,
      hotelName: row.name,
      city: row.city,
      country: row.country,
      imageUrl: row.image_url,
    }));
  });

export const getWallet = createServerFn({ method: "GET" })
  .middleware([authMiddleware])
  .handler(async ({ context }): Promise<WalletData> => {
    const profile = await ensureProfile(context.userId);
    const sql = await db();
    const withdrawalEligibility = await getWithdrawalEligibility(sql, context.userId);
    const rewards = await sql<{ id: number; day: string; amount_fcfa: number }>`
      select id, day::text as day, amount_fcfa from rewards
      where user_id = ${context.userId} order by day desc limit 60
    `;
    const withdrawals = await sql<{
      id: number;
      amount_fcfa: number;
      method: string;
      destination: string;
      status: string;
      note: string | null;
      created_at: string;
    }>`
      select id, amount_fcfa, method, destination, status, note,
             to_char(created_at at time zone 'UTC', 'YYYY-MM-DD"T"HH24:MI:SS"Z"') as created_at
      from withdrawals where user_id = ${context.userId}
      order by id desc limit 40
    `;
    const subscriptions = await sql<{
      id: number;
      plan_name: string;
      amount_fcfa: number;
      method: string;
      status: string;
      starts_on: string;
      ends_on: string;
      created_at: string;
    }>`
      select s.id, p.name as plan_name, s.amount_fcfa, s.method, s.status,
             s.starts_on::text as starts_on, s.ends_on::text as ends_on,
             to_char(s.created_at at time zone 'UTC', 'YYYY-MM-DD"T"HH24:MI:SS"Z"') as created_at
      from subscriptions s
      join plans p on p.id = s.plan_id
      where s.user_id = ${context.userId}
      order by s.id desc limit 20
    `;
    return {
      balanceFcfa: profile.balanceFcfa,
      minWithdrawal: await readMin(sql),
      approvedWithdrawalCount: withdrawalEligibility.approvedWithdrawalCount,
      referredCount: withdrawalEligibility.referredCount,
      rewards: rewards.map((row) => ({
        id: asInt(row.id),
        day: String(row.day).slice(0, 10),
        amountFcfa: asInt(row.amount_fcfa),
      })),
      withdrawals: withdrawals.map((row) => ({
        id: asInt(row.id),
        amountFcfa: asInt(row.amount_fcfa),
        method: row.method,
        destination: row.destination,
        status: row.status,
        note: row.note,
        createdAt: row.created_at,
      })),
      subscriptions: subscriptions.map((row) => ({
        id: asInt(row.id),
        planName: row.plan_name,
        amountFcfa: asInt(row.amount_fcfa),
        method: row.method,
        status: row.status,
        startsOn: String(row.starts_on).slice(0, 10),
        endsOn: String(row.ends_on).slice(0, 10),
        createdAt: row.created_at,
      })),
    };
  });

export const markNotificationsRead = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .handler(async ({ context }) => {
    await ensureProfile(context.userId);
    const sql = await db();
    await sql`update notifications set read = true where user_id = ${context.userId} and read = false`;
    return { ok: true };
  });

export const adminOverview = createServerFn({ method: "GET" })
  .middleware([authMiddleware])
  .handler(async ({ context }): Promise<AdminOverview> => {
    await requireAdmin(context.userId);
    const sql = await db();
    const today = todayInAbidjan();
    const start = addDays(today, -13);
    const [users, hotels, ratings, paid, pending, subs, seriesRows, mixRows] = await Promise.all([
      sql<{ n: number }>`select count(*)::int as n from profiles`,
      sql<{
        n: number;
      }>`select count(*)::int as n from hotels where active = true`,
      sql<{ n: number }>`select count(*)::int as n from ratings`,
      sql<{
        n: number;
      }>`select coalesce(sum(amount_fcfa), 0)::int as n from withdrawals where status = 'approved'`,
      sql<{
        n: number;
      }>`select count(*)::int as n from withdrawals where status = 'pending'`,
      sql<{
        n: number;
      }>`select count(*)::int as n from subscriptions where status = 'active' and ends_on >= ${today}::date`,
      sql<{ day: string; n: number }>`
        select day::text as day, count(*)::int as n from ratings
        where day >= ${start}::date and day <= ${today}::date
        group by day
      `,
      sql<{ name: string; n: number }>`
        select p.name, count(*)::int as n
        from subscriptions s join plans p on p.id = s.plan_id
        where s.status = 'active' and s.ends_on >= ${today}::date
        group by p.name, p.sort_order
        order by p.sort_order
      `,
    ]);
    const byDay = new Map(seriesRows.map((row) => [String(row.day).slice(0, 10), asInt(row.n)]));
    const series = Array.from({ length: 14 }, (_, index) => {
      const day = addDays(start, index);
      return { day, ratings: byDay.get(day) ?? 0 };
    });
    return {
      users: asInt(users[0]?.n),
      hotels: asInt(hotels[0]?.n),
      ratings: asInt(ratings[0]?.n),
      rewardsPaid: asInt(paid[0]?.n),
      pendingWithdrawals: asInt(pending[0]?.n),
      activeSubs: asInt(subs[0]?.n),
      series,
      planMix: mixRows.map((row) => ({ name: row.name, count: asInt(row.n) })),
    };
  });

export const adminUsers = createServerFn({ method: "GET" })
  .middleware([authMiddleware])
  .handler(async ({ context }): Promise<AdminUser[]> => {
    await requireAdmin(context.userId);
    const sql = await db();
    const today = todayInAbidjan();
    const rows = await sql<{
      user_id: string;
      display_name: string;
      email: string;
      country: string;
      role: string;
      banned: boolean;
      balance_fcfa: number;
      plan_name: string | null;
      plan_ends: string | null;
    }>`
      select p.user_id, p.display_name, u.email, p.country, p.role, p.banned, p.balance_fcfa,
             pl.name as plan_name, s.ends_on::text as plan_ends
      from profiles p
      join "user" u on u.id = p.user_id
      left join subscriptions s on s.id = (
        select id from subscriptions
        where user_id = p.user_id and status = 'active' and ends_on >= ${today}::date
        order by id desc limit 1
      )
      left join plans pl on pl.id = s.plan_id
      order by p.created_at desc
    `;
    return rows.map((row) => ({
      userId: row.user_id,
      displayName: row.display_name,
      email: row.email,
      country: row.country,
      role: row.role === "admin" ? "admin" : "user",
      banned: asBool(row.banned),
      balanceFcfa: asInt(row.balance_fcfa),
      planName: row.plan_name,
      planEnds: row.plan_ends ? String(row.plan_ends).slice(0, 10) : null,
    }));
  });

export const adminSetUser = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator(
    validate(
      z
        .object({
          userId: z.string().min(1),
          banned: z.boolean().optional(),
          balanceFcfa: z.number().int().min(0).max(2_000_000_000).optional(),
          balanceReason: z.string().trim().min(3).max(300).optional(),
        })
        .refine(
          (data) =>
            data.banned !== undefined ||
            (data.balanceFcfa !== undefined && data.balanceReason !== undefined),
          { message: "Indiquez un changement à effectuer et son motif." },
        ),
    ),
  )
  .handler(async ({ context, data }) => {
    const actor = await requireAdmin(context.userId);
    const sql = await db();
    if (data.userId === actor.userId && data.banned) {
      throw new Error("Vous ne pouvez pas suspendre votre propre compte.");
    }
    if (data.banned !== undefined) {
      await sql`
        update profiles set banned = ${data.banned}
        where user_id = ${data.userId}
      `;
    }
    if (data.balanceFcfa !== undefined) {
      if (!data.balanceReason) throw new Error("Le motif de modification est obligatoire.");
      const rows = await sql<{ id: number }>`
        with current as (
          select user_id, balance_fcfa
          from profiles
          where user_id = ${data.userId}
          for update
        ), updated as (
          update profiles p
          set balance_fcfa = ${data.balanceFcfa}
          from current c
          where p.user_id = c.user_id
          returning p.user_id, c.balance_fcfa as previous_balance_fcfa,
                    p.balance_fcfa as new_balance_fcfa
        )
        insert into admin_balance_adjustments (
          user_id, admin_user_id, previous_balance_fcfa, new_balance_fcfa, reason
        )
        select user_id, ${actor.userId}, previous_balance_fcfa, new_balance_fcfa,
               ${data.balanceReason}
        from updated
        returning id
      `;
      if (!rows.length) throw new Error("Utilisateur introuvable.");
    }
    return { ok: true };
  });

export const adminHotels = createServerFn({ method: "GET" })
  .middleware([authMiddleware])
  .handler(async ({ context }): Promise<Hotel[]> => {
    await requireAdmin(context.userId);
    const sql = await db();
    const rows = await sql<HotelRow>`
      select id, name, city, country, description, image_url, active
      from hotels order by id desc
    `;
    return rows.map(mapHotel);
  });

const hotelSchema = z.object({
  id: z.number().int().positive().optional(),
  name: z.string().min(2).max(120),
  city: z.string().min(2).max(80),
  country: z.string().min(2).max(80),
  description: z.string().min(10).max(500),
  imageUrl: z.string().min(1).max(500),
  active: z.boolean(),
});

async function ensureRotationPoolStaysComplete(sql: Sql, hotelId: number): Promise<void> {
  const hotel = await sql<{ active: boolean }>`
    select active from hotels where id = ${hotelId}
  `;
  if (!hotel[0] || !asBool(hotel[0].active)) return;
  const active = await sql<{ n: number }>`
    select count(*)::int as n from hotels where active = true
  `;
  if (asInt(active[0]?.n) <= 120) {
    throw new Error("Gardez au moins 120 hôtels actifs pour éviter les répétitions sur 30 jours.");
  }
}

export const adminSaveHotel = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator(validate(hotelSchema))
  .handler(async ({ context, data }) => {
    await requireAdmin(context.userId);
    const sql = await db();
    const imageUrl = cleanImage(data.imageUrl);
    if (data.id) {
      if (!data.active) await ensureRotationPoolStaysComplete(sql, data.id);
      await sql`
        update hotels set name = ${data.name.trim()}, city = ${data.city.trim()},
          country = ${data.country.trim()}, description = ${data.description.trim()},
          image_url = ${imageUrl}, active = ${data.active}
        where id = ${data.id}
      `;
      return { id: data.id };
    }
    const rows = await sql<{ id: number }>`
      insert into hotels (name, city, country, description, image_url, active)
      values (
        ${data.name.trim()}, ${data.city.trim()}, ${data.country.trim()},
        ${data.description.trim()}, ${imageUrl}, ${data.active}
      )
      returning id
    `;
    return { id: asInt(rows[0]?.id) };
  });

export const adminRemoveHotel = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator(validate(z.object({ id: z.number().int().positive() })))
  .handler(async ({ context, data }) => {
    await requireAdmin(context.userId);
    const sql = await db();
    await ensureRotationPoolStaysComplete(sql, data.id);
    const used = await sql<{
      n: number;
    }>`select count(*)::int as n from ratings where hotel_id = ${data.id}`;
    if (asInt(used[0]?.n) > 0) {
      await sql`update hotels set active = false where id = ${data.id}`;
      return { deactivated: true };
    }
    await sql`delete from hotels where id = ${data.id}`;
    return { deactivated: false };
  });

export const adminImportHotels = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator(validate(z.object({ csv: z.string().min(1).max(20000) })))
  .handler(async ({ context, data }) => {
    await requireAdmin(context.userId);
    const sql = await db();
    const lines = data.csv
      .split(/\r?\n/)
      .map((line) => line.trim())
      .filter(Boolean);
    let count = 0;
    for (const line of lines) {
      const cells = line.split(";").map((cell) => cell.trim());
      if (/^nom$/i.test(cells[0] ?? "")) continue;
      if (cells.length < 5) throw new Error("Chaque ligne : Nom;Ville;Pays;Description;Image");
      const name = cells[0] ?? "";
      const city = cells[1] ?? "";
      const country = cells[2] ?? "";
      const description = cells[3] ?? "";
      const imageUrl = cleanImage(cells.slice(4).join(";"));
      if (name.length < 2 || city.length < 2 || country.length < 2 || description.length < 10) {
        throw new Error(`Ligne incomplète : ${name || "sans nom"}`);
      }
      await sql`
        insert into hotels (name, city, country, description, image_url)
        values (${name}, ${city}, ${country}, ${description}, ${imageUrl})
      `;
      count += 1;
      if (count > 40) throw new Error("40 lignes maximum.");
    }
    if (!count) throw new Error("Aucune ligne à importer.");
    return { count };
  });

export const adminGetLineup = createServerFn({ method: "GET" })
  .middleware([authMiddleware])
  .handler(async ({ context }): Promise<LineupData> => {
    await requireAdmin(context.userId);
    const sql = await db();
    const today = todayInAbidjan();
    const { hotels } = await lineupHotels(sql, today);
    const all = await sql<HotelRow>`
      select id, name, city, country, description, image_url, active from hotels where active = true order by name
    `;
    return {
      today,
      selectedIds: hotels.map((hotel) => hotel.id),
      hotels: all.map(mapHotel),
    };
  });

export const adminSetLineup = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator(validate(z.object({ hotelIds: z.array(z.number().int().positive()).length(4) })))
  .handler(async ({ context, data }) => {
    await requireAdmin(context.userId);
    const ids = [...new Set(data.hotelIds)];
    if (ids.length !== 4) throw new Error("Choisissez quatre hôtels distincts.");
    const sql = await db();
    const rows = await sql<{
      id: number;
    }>`select id from hotels where active = true`;
    const active = new Set(rows.map((row) => asInt(row.id)));
    if (!ids.every((id) => active.has(id))) throw new Error("Un des hôtels n'est pas disponible.");
    const today = todayInAbidjan();
    if (active.size >= 120) {
      const scheduleRows = await sql<{ day: string; hotel_ids: string }>`
        select day::text as day, hotel_ids from daily_lineup
        where day >= ${addDays(today, -29)}::date and day < ${today}::date
      `;
      const savedByDay = new Map(
        scheduleRows.map((row) => [String(row.day).slice(0, 10), row.hotel_ids]),
      );
      const used = previouslyUsedHotelIds([...active], today, savedByDay);
      if (ids.some((id) => used.has(id))) {
        throw new Error("Ces hôtels ont déjà été affichés au cours des 29 derniers jours.");
      }
    }
    const value = ids.join(",");
    await sql`
      insert into daily_lineup (day, hotel_ids) values (${today}::date, ${value})
      on conflict (day) do update set hotel_ids = excluded.hotel_ids, updated_at = now()
    `;
    return { ok: true };
  });

export const adminUpdatePlan = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator(
    validate(
      z.object({
        id: z.string().min(1).max(40),
        priceFcfa: z.number().int().min(0).max(10_000_000),
        dailyRewardFcfa: z.number().int().min(0).max(1_000_000),
        durationDays: z.number().int().min(1).max(365),
        active: z.boolean(),
      }),
    ),
  )
  .handler(async ({ context, data }) => {
    await requireAdmin(context.userId);
    const sql = await db();
    await sql`
      update plans set price_fcfa = ${data.priceFcfa}, daily_reward_fcfa = ${data.dailyRewardFcfa},
        duration_days = ${data.durationDays}, active = ${data.active}
      where id = ${data.id}
    `;
    return { ok: true };
  });

export const adminSetMinimum = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator(validate(z.object({ amountFcfa: z.number().int().min(0).max(1_000_000) })))
  .handler(async ({ context, data }) => {
    await requireAdmin(context.userId);
    const sql = await db();
    const value = String(data.amountFcfa);
    await sql`
      insert into app_settings (key, value) values ('min_withdrawal', ${value})
      on conflict (key) do update set value = excluded.value
    `;
    return { ok: true };
  });

export const adminSetBankTransferDetails = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator(validate(bankTransferDetailsSchema))
  .handler(async ({ context, data }) => {
    await requireAdmin(context.userId);
    const sql = await db();
    await sql`
      insert into app_settings (key, value)
      values ('bank_transfer_details', ${JSON.stringify(data)})
      on conflict (key) do update set value = excluded.value
    `;
    return { ok: true };
  });

export const adminFinance = createServerFn({ method: "GET" })
  .middleware([authMiddleware])
  .handler(async ({ context }): Promise<AdminFinance> => {
    await requireAdmin(context.userId);
    const sql = await db();
    const plans = await listPlans(sql);
    const withdrawals = await sql<{
      id: number;
      user_id: string;
      display_name: string;
      email: string;
      amount_fcfa: number;
      method: string;
      destination: string;
      status: string;
      note: string | null;
      created_at: string;
    }>`
      select w.id, w.user_id, p.display_name, u.email, w.amount_fcfa, w.method, w.destination,
             w.status, w.note,
             to_char(w.created_at at time zone 'UTC', 'YYYY-MM-DD"T"HH24:MI:SS"Z"') as created_at
      from withdrawals w
      join profiles p on p.user_id = w.user_id
      join "user" u on u.id = w.user_id
      where w.status = 'pending'
         or w.id in (
           select id from withdrawals
           where status <> 'pending'
           order by id desc
           limit 40
         )
      order by case when w.status = 'pending' then 0 else 1 end, w.id desc
    `;
    const subscriptions = await sql<{
      id: number;
      display_name: string;
      email: string;
      plan_name: string;
      amount_fcfa: number;
      method: string;
      status: string;
      starts_on: string;
      ends_on: string;
      payment_proof: string | null;
    }>`
      select s.id, p.display_name, u.email, pl.name as plan_name, s.amount_fcfa, s.method, s.status,
             s.starts_on::text as starts_on, s.ends_on::text as ends_on,
             case when s.status = 'pending' then s.payment_proof else null end as payment_proof
      from subscriptions s
      join profiles p on p.user_id = s.user_id
      join "user" u on u.id = s.user_id
      join plans pl on pl.id = s.plan_id
      order by case when s.status = 'pending' then 0 else 1 end, s.id desc limit 40
    `;
    const mapWithdrawal = (row: (typeof withdrawals)[number]): AdminWithdrawal => ({
      id: asInt(row.id),
      userId: row.user_id,
      displayName: row.display_name,
      email: row.email,
      amountFcfa: asInt(row.amount_fcfa),
      method: row.method,
      destination: row.destination,
      status: row.status,
      note: row.note,
      createdAt: row.created_at,
    });
    const mapSub = (row: (typeof subscriptions)[number]): AdminSubscription => ({
      id: asInt(row.id),
      displayName: row.display_name,
      email: row.email,
      planName: row.plan_name,
      amountFcfa: asInt(row.amount_fcfa),
      method: row.method,
      status: row.status,
      startsOn: String(row.starts_on).slice(0, 10),
      endsOn: String(row.ends_on).slice(0, 10),
      paymentProof: row.payment_proof,
    });
    return {
      minWithdrawal: await readMin(sql),
      bankTransferDetails: await readBankTransferDetails(sql),
      plans,
      withdrawals: withdrawals.map(mapWithdrawal),
      subscriptions: subscriptions.map(mapSub),
    };
  });

export const adminReviewWithdrawal = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator(
    validate(
      z.object({
        id: z.number().int().positive(),
        decision: z.enum(["approved", "rejected"]),
        note: z.string().max(200).optional(),
      }),
    ),
  )
  .handler(async ({ context, data }) => {
    await requireAdmin(context.userId);
    const sql = await db();
    const note = data.note?.trim() || null;
    const rows = await sql<{ user_id: string; amount_fcfa: number }>`
      update withdrawals
      set status = ${data.decision}, note = ${note}, reviewed_at = now()
      where id = ${data.id} and status = 'pending'
      returning user_id, amount_fcfa
    `;
    const row = rows[0];
    if (!row) throw new Error("Cette demande n'est plus en attente.");
    if (data.decision === "rejected") {
      await sql`
        update profiles set balance_fcfa = balance_fcfa + ${asInt(row.amount_fcfa)}
        where user_id = ${row.user_id}
      `;
    }
    await notify(
      sql,
      row.user_id,
      `wd-result-${data.id}`,
      data.decision === "approved" ? "Retrait validé" : "Retrait refusé",
      data.decision === "approved"
        ? "Votre retrait a été marqué comme versé."
        : "Votre retrait a été refusé. Le montant est revenu sur votre solde.",
    );
    return { ok: true };
  });

export const adminRatings = createServerFn({ method: "GET" })
  .middleware([authMiddleware])
  .handler(async ({ context }): Promise<AdminRating[]> => {
    await requireAdmin(context.userId);
    const sql = await db();
    const rows = await sql<{
      id: number;
      day: string;
      stars: number;
      comment: string | null;
      hotel_name: string;
      display_name: string;
      email: string;
    }>`
      select r.id, r.day::text as day, r.stars, r.comment, h.name as hotel_name,
             p.display_name, u.email
      from ratings r
      join hotels h on h.id = r.hotel_id
      join profiles p on p.user_id = r.user_id
      join "user" u on u.id = r.user_id
      order by r.id desc limit 60
    `;
    return rows.map((row) => ({
      id: asInt(row.id),
      day: String(row.day).slice(0, 10),
      stars: asInt(row.stars),
      comment: row.comment,
      hotelName: row.hotel_name,
      displayName: row.display_name,
      email: row.email,
    }));
  });

export const adminDeleteRating = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator(validate(z.object({ id: z.number().int().positive() })))
  .handler(async ({ context, data }) => {
    await requireAdmin(context.userId);
    const sql = await db();
    await sql`delete from ratings where id = ${data.id}`;
    return { ok: true };
  });

export const adminBroadcast = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator(
    validate(
      z.object({
        title: z.string().min(2).max(80),
        body: z.string().min(2).max(300),
      }),
    ),
  )
  .handler(async ({ context, data }) => {
    await requireAdmin(context.userId);
    const sql = await db();
    const rows = await sql<{
      user_id: string;
    }>`select user_id from profiles where banned = false`;
    for (const row of rows) {
      await sql`
        insert into notifications (user_id, title, body)
        values (${row.user_id}, ${data.title.trim()}, ${data.body.trim()})
      `;
    }
    return { count: rows.length };
  });
