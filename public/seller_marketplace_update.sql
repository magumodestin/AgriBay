-- FarmLink: seller delete + public seller cards.
-- Run ONCE in Supabase > SQL Editor. Safe to re-run.

-- 1) Sellers can delete their OWN products and livestock listings.
alter table public.products  enable row level security;
alter table public.livestock enable row level security;

drop policy if exists "Sellers can delete their own products" on public.products;
create policy "Sellers can delete their own products"
  on public.products for delete
  using (auth.uid() = seller_id);

drop policy if exists "Sellers can delete their own livestock" on public.livestock;
create policy "Sellers can delete their own livestock"
  on public.livestock for delete
  using (auth.uid() = seller_id);

-- 2) Public "seller card": only name, photo, farm town and join date of APPROVED sellers.
--    (profiles stays private - phone, bank details etc. are NOT exposed.)
create or replace view public.seller_public as
  select id, full_name, avatar_url, farm_location, created_at
  from public.profiles
  where role = 'seller' and verification_status = 'approved';

grant select on public.seller_public to anon, authenticated;

notify pgrst, 'reload schema';
