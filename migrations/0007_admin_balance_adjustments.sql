-- Keep an audit trail for manual administrator balance updates.
create table if not exists admin_balance_adjustments (
  id serial primary key,
  user_id text not null,
  admin_user_id text not null,
  previous_balance_fcfa integer not null check (previous_balance_fcfa >= 0),
  new_balance_fcfa integer not null check (new_balance_fcfa >= 0),
  reason text not null,
  created_at timestamptz not null default now()
);

create index if not exists admin_balance_adjustments_user_created_idx
  on admin_balance_adjustments (user_id, created_at desc);
