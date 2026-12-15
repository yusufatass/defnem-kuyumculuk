-- =====================================================================
-- Defne Kuyumculuk iletişim bilgileri (site ayarları)
-- Supabase Dashboard > SQL Editor'e yapıştırıp çalıştır. Tekrar çalıştırılması güvenlidir.
-- Aynı bilgiler admin panelinde Site Ayarları sayfasından da değiştirilebilir.
--
-- E-posta ve çalışma saatlerine dokunulmaz.
-- =====================================================================

update public.settings set
  whatsapp      = '905056335110',            -- WhatsApp butonları için: yalnızca rakam, başında 90
  phone         = '+90 505 633 51 10',       -- sitede görünen telefon (WhatsApp ile aynı hat)
  address       = 'Evila Evleri, Süleyman Çelebi Cd. A1 1 Blok No: 20, 34000 Başakşehir/İstanbul',
  instagram_url = 'https://www.instagram.com/defnekuyumculuk_/',
  map_url       = 'https://www.google.com/maps/place/DEFNE+Kuyumculuk/@41.100891,28.7846983,17z/data=!3m1!4b1!4m6!3m5!1s0x14caa53524262d71:0xef10f06131cfa3a4!8m2!3d41.100891!4d28.7872732!16s%2Fg%2F11tfh95f7g',
  updated_at    = now()
where id = 1;
