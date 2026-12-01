-- Auréa: hotels, plans, ratings, wallets.

create table if not exists profiles (
  user_id text primary key,
  display_name text not null,
  photo_url text,
  country text not null default 'Côte d''Ivoire',
  role text not null default 'user',
  banned boolean not null default false,
  balance_fcfa integer not null default 0,
  created_at timestamptz not null default now(),
  constraint profiles_role_chk check (role in ('user', 'admin')),
  constraint profiles_balance_chk check (balance_fcfa >= 0)
);

create table if not exists plans (
  id text primary key,
  name text not null,
  price_fcfa integer not null,
  daily_reward_fcfa integer not null,
  duration_days integer not null,
  blurb text not null,
  sort_order integer not null,
  active boolean not null default true
);

create table if not exists hotels (
  id serial primary key,
  name text not null,
  city text not null,
  country text not null,
  description text not null,
  image_url text not null,
  active boolean not null default true,
  created_at timestamptz not null default now()
);

create table if not exists daily_lineup (
  day date primary key,
  hotel_ids text not null,
  updated_at timestamptz not null default now()
);

create table if not exists subscriptions (
  id serial primary key,
  user_id text not null,
  plan_id text not null references plans (id),
  starts_on date not null,
  ends_on date not null,
  amount_fcfa integer not null,
  method text not null,
  destination text not null,
  status text not null default 'active',
  created_at timestamptz not null default now(),
  constraint subscriptions_status_chk check (status in ('active', 'expired', 'replaced'))
);

create table if not exists ratings (
  id serial primary key,
  user_id text not null,
  hotel_id integer not null references hotels (id),
  day date not null,
  stars integer not null,
  comment text,
  created_at timestamptz not null default now(),
  constraint ratings_stars_chk check (stars between 1 and 5)
);

create unique index if not exists ratings_user_hotel_day_uq on ratings (user_id, hotel_id, day);
create index if not exists ratings_user_day_idx on ratings (user_id, day);

create table if not exists rewards (
  id serial primary key,
  user_id text not null,
  day date not null,
  amount_fcfa integer not null,
  created_at timestamptz not null default now()
);

create unique index if not exists rewards_user_day_uq on rewards (user_id, day);

create table if not exists withdrawals (
  id serial primary key,
  user_id text not null,
  amount_fcfa integer not null,
  method text not null,
  destination text not null,
  status text not null default 'pending',
  note text,
  created_at timestamptz not null default now(),
  reviewed_at timestamptz,
  constraint withdrawals_status_chk check (status in ('pending', 'approved', 'rejected'))
);

create index if not exists withdrawals_status_idx on withdrawals (status);

create table if not exists notifications (
  id serial primary key,
  user_id text not null,
  kind text,
  title text not null,
  body text not null,
  read boolean not null default false,
  created_at timestamptz not null default now()
);

create unique index if not exists notifications_user_kind_uq
  on notifications (user_id, kind) where kind is not null;
create index if not exists notifications_user_idx on notifications (user_id, created_at desc);

create table if not exists app_settings (
  key text primary key,
  value text not null
);

insert into app_settings (key, value) values ('min_withdrawal', '2000')
on conflict (key) do nothing;

insert into plans (id, name, price_fcfa, daily_reward_fcfa, duration_days, blurb, sort_order) values
  ('basic', 'Basic', 1000, 100, 30, 'Quatre notes par jour, pour prendre le rythme.', 1),
  ('silver', 'Silver', 3000, 350, 30, 'Une récompense plus nette, sans changer l''habitude.', 2),
  ('gold', 'Gold', 5000, 600, 30, 'Le palier des membres qui notent vraiment chaque jour.', 3),
  ('platinum', 'Platinum', 10000, 1300, 30, 'La récompense la plus haute, trente jours durant.', 4)
on conflict (id) do nothing;

insert into hotels (name, city, country, description, image_url) values
  ('Palais des Lagunes', 'Abidjan', 'Côte d''Ivoire', 'Piscine bordée de palmiers, chambres ouvertes sur la lagune Ébrié. Un grand hôtel de Cocody, calme dès la fin d''après-midi.', '/hotels/01.jpg'),
  ('Tour des Alizés', 'Dakar', 'Sénégal', 'Tour vitrée face à l''Atlantique, hall illuminé le soir. Le repère du Plateau pour les escales d''affaires.', '/hotels/02.jpg'),
  ('Les Pilotis', 'Assinie', 'Côte d''Ivoire', 'Bungalows sur pilotis au-dessus d''une eau très claire. On y vient pour le silence et les pontons au soleil.', '/hotels/03.jpg'),
  ('Carré Blanc', 'Accra', 'Ghana', 'Volumes blancs, bassin géométrique, chambres largement vitrées. Un hôtel contemporain près d''Airport City.', '/hotels/04.jpg'),
  ('Villa Corail', 'Saly', 'Sénégal', 'Piscine à débordement ouverte sur l''océan, transats bas, lumière de fin de journée. La Petite Côte dans sa version la plus posée.', '/hotels/05.jpg'),
  ('Jardin des Palmes', 'Grand-Bassam', 'Côte d''Ivoire', 'Toits terracotta, grande pelouse et piscine libre sous les palmes. À quelques minutes de la vieille ville.', '/hotels/06.jpg'),
  ('Domaine des Palmiers', 'Marrakech', 'Maroc', 'Cabanes de toile, bassin long et allée de palmiers. Une palmeraie tenue comme une maison de famille.', '/hotels/07.jpg'),
  ('Hôtel Lamparos', 'Casablanca', 'Maroc', 'Suites hautes, linge épais, lampes basses et vue sur la ville blanche. Le soir, la chambre devient un salon.', '/hotels/08.jpg');
