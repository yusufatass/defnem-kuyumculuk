-- =====================================================================
-- Defne Kuyumculuk iletişim bilgileri: DÜZELTME (0003'teki bilgiler yanlıştı)
-- Supabase Dashboard > SQL Editor'e yapıştırıp çalıştır. Tekrar çalıştırılması güvenlidir.
-- 0003'ü çalıştırmadıysan çalıştırmana gerek yok; bu dosya aynı alanların hepsini yazar.
-- Aynı bilgiler admin panelinde Site Ayarları sayfasından da değiştirilebilir.
--
-- E-posta ve çalışma saatlerine dokunulmaz.
-- =====================================================================

update public.settings set
  whatsapp      = '905535340429',            -- WhatsApp butonları için: yalnızca rakam, başında 90
  phone         = '+90 553 534 04 29',       -- sitede görünen telefon (WhatsApp ile aynı hat)
  address       = 'Molla Fenari, Kılıççılar Sok. No: 47, 34130 Fatih/İstanbul',
  instagram_url = 'https://www.instagram.com/dfnkuyumculuk',
  map_url       = 'https://www.google.com/maps/place/Molla+Fenari,+K%C4%B1l%C4%B1%C3%A7%C3%A7%C4%B1lar+Sok.+No:47,+34130+Fatih%2F%C4%B0stanbul/@41.010847,28.9682321,17z/data=!3m1!4b1!4m6!3m5!1s0x14cab99405be9c5b:0x75fb2b87d8c6a287!8m2!3d41.010847!4d28.970807!16s%2Fg%2F11vyrqf4g2',
  updated_at    = now()
where id = 1;
