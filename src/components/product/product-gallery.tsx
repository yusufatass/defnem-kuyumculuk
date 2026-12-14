"use client";

import { useState } from "react";
import Image from "next/image";
import { ChevronLeft, ChevronRight, Gem } from "lucide-react";
import type { ProductImage } from "@/lib/types";

/** Büyük görsel + küçük resimler. Görseller sıralı (kapak önce) gelir. */
export function ProductGallery({ images, name }: { images: ProductImage[]; name: string }) {
  const [active, setActive] = useState(0);
  const count = images.length;

  if (count === 0) {
    return (
      <div className="flex aspect-square items-center justify-center bg-gradient-to-br from-graphite via-coal to-ink ring-1 ring-line">
        <Gem className="h-20 w-20 text-gold/30" strokeWidth={0.7} />
      </div>
    );
  }

  const go = (delta: number) => setActive((i) => (i + delta + count) % count);
  const current = images[active];

  return (
    <div className="space-y-4">
      <div
        className="group relative aspect-square overflow-hidden bg-coal ring-1 ring-line focus:outline-none focus-visible:ring-gold/60"
        tabIndex={count > 1 ? 0 : undefined}
        onKeyDown={(e) => {
          if (e.key === "ArrowLeft") go(-1);
          if (e.key === "ArrowRight") go(1);
        }}
        aria-roledescription="galeri"
        aria-label={`${name}: görsel ${active + 1} / ${count}`}
      >
        <Image
          key={current.id}
          src={current.url}
          alt={current.alt ?? name}
          fill
          priority={active === 0}
          sizes="(max-width: 1024px) 100vw, 50vw"
          className="object-cover"
        />

        {count > 1 && (
          <>
            <GalleryArrow side="left" onClick={() => go(-1)} />
            <GalleryArrow side="right" onClick={() => go(1)} />
            <span className="absolute bottom-3 right-3 bg-ink/70 px-2 py-1 text-[10px] tracking-[0.2em] text-mist backdrop-blur">
              {active + 1} / {count}
            </span>
          </>
        )}
      </div>

      {count > 1 && (
        <ul className="grid grid-cols-5 gap-3">
          {images.map((img, i) => (
            <li key={img.id}>
              <button
                type="button"
                onClick={() => setActive(i)}
                aria-label={`Görsel ${i + 1}`}
                aria-current={i === active}
                className={`relative block aspect-square w-full overflow-hidden bg-coal ring-1 transition ${
                  i === active ? "ring-gold" : "ring-line opacity-60 hover:opacity-100"
                }`}
              >
                <Image src={img.url} alt="" fill sizes="120px" className="object-cover" />
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

function GalleryArrow({ side, onClick }: { side: "left" | "right"; onClick: () => void }) {
  const Icon = side === "left" ? ChevronLeft : ChevronRight;
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={side === "left" ? "Önceki görsel" : "Sonraki görsel"}
      className={`absolute top-1/2 -translate-y-1/2 ${side === "left" ? "left-3" : "right-3"} flex h-10 w-10 items-center justify-center border border-gold/40 bg-ink/70 text-gold opacity-0 backdrop-blur transition hover:border-gold group-hover:opacity-100 focus-visible:opacity-100 max-lg:opacity-100`}
    >
      <Icon className="h-5 w-5" strokeWidth={1.2} />
    </button>
  );
}
