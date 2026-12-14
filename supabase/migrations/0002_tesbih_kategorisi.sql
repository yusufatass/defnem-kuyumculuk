-- =====================================================================
-- Tesbih üst kategorisi
-- Supabase Dashboard > SQL Editor'e yapıştırıp çalıştır.
-- Tekrar çalıştırılması güvenli: "tesbih" slug'ı zaten varsa hiçbir şey eklemez.
--
-- Not: Pırlanta (üst kategori) ile Küpe ve Bileklik (Altın ve Pırlanta altında)
-- 0001_init.sql ile zaten oluşturuldu; burada yeniden eklenmez.
-- =====================================================================

insert into public.categories (name, slug, sort_order)
select 'Tesbih', 'tesbih',
       coalesce((select max(sort_order) from public.categories where parent_id is null), 0) + 1
where not exists (select 1 from public.categories where slug = 'tesbih');
