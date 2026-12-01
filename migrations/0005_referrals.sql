-- Referral codes, attribution, and one-time commission ledger.
alter table profiles add column if not exists referral_code text;

update profiles
set referral_code = upper(substr(md5(user_id), 1, 12))
where referral_code is null;

create unique index if not exists profiles_referral_code_uq
  on profiles (referral_code) where referral_code is not null;

create table if not exists referrals (
  referred_user_id text primary key,
  referrer_user_id text not null,
  referral_code text not null,
  created_at timestamptz not null default now(),
  constraint referrals_no_self_chk check (referred_user_id <> referrer_user_id)
);

create index if not exists referrals_referrer_idx on referrals (referrer_user_id, created_at desc);

create table if not exists referral_commissions (
  subscription_id integer primary key references subscriptions (id),
  referrer_user_id text not null,
  referred_user_id text not null,
  subscription_amount_fcfa integer not null check (subscription_amount_fcfa > 0),
  commission_fcfa integer not null check (commission_fcfa >= 0),
  created_at timestamptz not null default now()
);

create index if not exists referral_commissions_referrer_idx
  on referral_commissions (referrer_user_id, created_at desc);
