-- Subscription payments are submitted with a proof and activated by an admin.
alter table subscriptions drop constraint if exists subscriptions_status_chk;
alter table subscriptions add constraint subscriptions_status_chk
  check (status in ('pending', 'active', 'expired', 'replaced', 'rejected'));

alter table subscriptions add column if not exists payment_proof text;
create index if not exists subscriptions_pending_idx
  on subscriptions (status, id desc) where status = 'pending';

insert into app_settings (key, value) values ('payment_schema_revision', 'manual-plan-payment-v1')
on conflict (key) do update set value = excluded.value;
