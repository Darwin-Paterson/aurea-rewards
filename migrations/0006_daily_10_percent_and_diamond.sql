-- Each plan earns 10% of its price per completed day for its 30-day duration.
insert into plans (id, name, price_fcfa, daily_reward_fcfa, duration_days, blurb, sort_order, active) values
  ('basic', 'Basic', 4000, 400, 30, 'Quatre notes par jour, pour prendre le rythme.', 1, true),
  ('silver', 'Silver', 12000, 1200, 30, 'Une récompense plus nette, sans changer l''habitude.', 2, true),
  ('gold', 'Gold', 30000, 3000, 30, 'Le palier des membres qui notent vraiment chaque jour.', 3, true),
  ('platinum', 'Platinum', 120000, 12000, 30, 'La récompense la plus haute, trente jours durant.', 4, true),
  ('diamond', 'Diamond', 600000, 60000, 30, 'Le forfait Diamond, avec 10 % de récompense par jour.', 5, true)
on conflict (id) do update set
  name = excluded.name,
  price_fcfa = excluded.price_fcfa,
  daily_reward_fcfa = excluded.daily_reward_fcfa,
  duration_days = excluded.duration_days,
  blurb = excluded.blurb,
  sort_order = excluded.sort_order;

insert into app_settings (key, value) values ('catalog_revision', 'western-hotels-daily-10-v1')
on conflict (key) do update set value = excluded.value;
