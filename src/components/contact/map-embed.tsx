"use client";

import { useState } from "react";
import { MapPin } from "lucide-react";

/**
 * Google haritası, ziyaretçi "Haritayı göster"e tıklayınca yüklenir: sayfa hızlı açılır ve
 * Google çerezleri onay olmadan yüklenmez.
 */
export function MapEmbed({ latitude, longitude, mapUrl }: { latitude: number; longitude: number; mapUrl: string | null }) {
  const [open, setOpen] = useState(false);
  const src = `https://www.google.com/maps/embed?origin=mfe&pb=!1m3!2m1!1s${latitude},${longitude}!6i16!3m1!1str!5m1!1str`;

  return (
    <div className="relative h-full min-h-[360px] overflow-hidden border border-line bg-gradient-to-br from-graphite via-coal to-ink">
      {open ? (
        <iframe
          src={src}
          title="Defne Kuyumculuk konumu"
          className="absolute inset-0 h-full w-full border-0"
          loading="lazy"
          referrerPolicy="no-referrer-when-downgrade"
          allowFullScreen
        />
      ) : (
        <div className="absolute inset-0 flex flex-col items-center justify-center gap-5 p-8 text-center">
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_45%,rgba(201,164,92,0.12),transparent_65%)]" />
          <MapPin className="relative h-10 w-10 text-gold" strokeWidth={1.2} />
          <button type="button" onClick={() => setOpen(true)} className="btn-ghost relative">
            Haritayı Göster
          </button>
          <p className="relative max-w-xs text-[11px] leading-relaxed text-mist">
            Harita Google tarafından yüklenir; tıkladığınızda Google&apos;ın çerezleri kullanılabilir.
          </p>
          {mapUrl && (
            <a href={mapUrl} target="_blank" rel="noopener" className="relative text-xs uppercase tracking-[0.18em] text-gold hover:text-gold-light">
              Google Haritalar&apos;da aç →
            </a>
          )}
        </div>
      )}
    </div>
  );
}
