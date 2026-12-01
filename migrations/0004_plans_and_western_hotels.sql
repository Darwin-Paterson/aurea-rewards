-- Reprice the four plans while preserving their existing daily-reward ratios.
update plans set price_fcfa = 4000, daily_reward_fcfa = 400 where id = 'basic';
update plans set price_fcfa = 12000, daily_reward_fcfa = 1400 where id = 'silver';
update plans set price_fcfa = 30000, daily_reward_fcfa = 3600 where id = 'gold';
update plans set price_fcfa = 120000, daily_reward_fcfa = 15600 where id = 'platinum';

-- Replace the original Africa-based sample hotels with Western destinations.
update hotels set
  name = 'Hôtel Lumière', city = 'Paris', country = 'France',
  description = 'Façade en pierre claire, cour intérieure paisible et chambres lumineuses à deux pas des galeries du centre.'
where id = 1;

update hotels set
  name = 'Villa Bellini', city = 'Rome', country = 'Italie',
  description = 'Terrasse ombragée, jardin de citronniers et salons aux tons chauds dans un quartier historique de Rome.'
where id = 2;

update hotels set
  name = 'The Waverley', city = 'Londres', country = 'Royaume-Uni',
  description = 'Adresse élégante dans une maison géorgienne, avec un salon feutré et des chambres ouvertes sur les rues de Londres.'
where id = 3;

update hotels set
  name = 'Casa Mirador', city = 'Barcelone', country = 'Espagne',
  description = 'Patio méditerranéen, lignes modernistes et grande terrasse ensoleillée au cœur de Barcelone.'
where id = 4;

update hotels set
  name = 'The Whitmore', city = 'New York', country = 'États-Unis',
  description = 'Hôtel urbain aux grandes baies vitrées, lobby animé et vues sur les avenues de Manhattan.'
where id = 5;

update hotels set
  name = 'Maison Bellecour', city = 'Lyon', country = 'France',
  description = 'Maison de ville rénovée, cour arborée et chambres sobres près des quais et des tables lyonnaises.'
where id = 6;

update hotels set
  name = 'Palazzo Riva', city = 'Venise', country = 'Italie',
  description = 'Palais vénitien restauré, salon aux fresques délicates et fenêtres donnant sur les canaux du quartier.'
where id = 7;

update hotels set
  name = 'Hotel Alder & Pine', city = 'Vancouver', country = 'Canada',
  description = 'Bois clair, jardin de conifères et chambres ouvertes sur les montagnes et les toits de Vancouver.'
where id = 8;

insert into app_settings (key, value) values ('catalog_revision', 'western-hotels-v1')
on conflict (key) do update set value = excluded.value;
