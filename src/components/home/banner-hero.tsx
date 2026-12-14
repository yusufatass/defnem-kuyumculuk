"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { ChevronLeft, ChevronRight } from "lucide-react";
import type { Banner } from "@/lib/types";

const INTERVAL_MS = 6000;
const SWIPE_PX = 50;

/**
 * Anasayfa hero'su: yayındaki bannerlar. Birden fazlaysa slayt gösterisi:
 * 6 sn'de bir geçer; fare üzerindeyken, odak içerideyken, sekme arka plandayken
 * ve "hareketi azalt" tercihinde otomatik geçiş durur.
 */
export function BannerHero({ banners }: { banners: Banner[] }) {
  const count = banners.length;
  const [active, setActive] = useState(0);
  const [paused, setPaused] = useState(false);
  const [reducedMotion, setReducedMotion] = useState(false);
  const touchX = useRef<number | null>(null);

  const go = useCallback((delta: number) => setActive((i) => (i + delta + count) % count), [count]);

  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => setReducedMotion(mq.matches);
    update();
    mq.addEventListener("change", update);
    return () => mq.removeEventListener("change", update);
  }, []);

  useEffect(() => {
    if (count < 2 || paused || reducedMotion) return;
    const timer = setInterval(() => {
      if (!document.hidden) go(1);
    }, INTERVAL_MS);
    return () => clearInterval(timer);
  }, [count, paused, reducedMotion, go, active]);

  return (
    <section
      className="relative isolate h-[72vh] min-h-[440px] max-h-[820px] overflow-hidden border-b border-line bg-ink"
      aria-roledescription={count > 1 ? "slayt gösterisi" : undefined}
      aria-label="Öne çıkanlar"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocus={() => setPaused(true)}
      onBlur={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget)) setPaused(false);
      }}
      onKeyDown={(e) => {
        if (count < 2) return;
        if (e.key === "ArrowLeft") go(-1);
        if (e.key === "ArrowRight") go(1);
      }}
      onTouchStart={(e) => { touchX.current = e.touches[0].clientX; }}
      onTouchEnd={(e) => {
        if (touchX.current == null || count < 2) return;
        const dx = e.changedTouches[0].clientX - touchX.current;
        if (Math.abs(dx) > SWIPE_PX) go(dx < 0 ? 1 : -1);
        touchX.current = null;
      }}
    >
      <h1 className="sr-only">Defnem Kuyumculuk · Altın ve Pırlanta Mücevher</h1>
      {banners.map((b, i) => (
        <Slide key={b.id} banner={b} index={i} count={count} active={i === active} />
      ))}

      {count > 1 && (
        <>
          <Arrow side="left" onClick={() => go(-1)} />
          <Arrow side="right" onClick={() => go(1)} />
          <div className="absolute inset-x-0 bottom-6 z-10 flex justify-center gap-2">
            {banners.map((b, i) => (
              <button
                key={b.id}
                type="button"
                onClick={() => setActive(i)}
                aria-label={`${i + 1}. banner`}
                aria-current={i === active}
                className="group p-1.5"
              >
                <span
                  className={`block h-px transition-all duration-500 ${
                    i === active ? "w-10 bg-gold" : "w-5 bg-ivory/40 group-hover:bg-ivory/70"
                  }`}
                />
              </button>
            ))}
          </div>
        </>
      )}
    </section>
  );
}

function Slide({ banner: b, index, count, active }: { banner: Banner; index: number; count: number; active: boolean }) {
  const external = b.link_url?.startsWith("http");

  return (
    <div
      className={`absolute inset-0 transition-opacity duration-1000 ease-out ${active ? "z-[1] opacity-100" : "opacity-0"}`}
      aria-roledescription={count > 1 ? "slayt" : undefined}
      aria-label={count > 1 ? `${index + 1} / ${count}` : undefined}
      aria-hidden={!active}
      inert={!active}
    >
      <Image
        src={b.image_url}
        alt={b.title ?? ""}
        fill
        priority={index === 0}
        sizes="100vw"
        className={`object-cover transition-transform duration-[7000ms] ease-out ${active ? "scale-105" : "scale-100"}`}
      />
      <div className="absolute inset-0 bg-gradient-to-r from-ink/90 via-ink/45 to-transparent" />
      <div className="absolute inset-x-0 bottom-0 h-1/3 bg-gradient-to-t from-ink/70 to-transparent" />

      <div className="container-luxe relative flex h-full flex-col justify-center">
        <div className="max-w-xl">
          {b.title && (
            <h2 className="heading text-4xl leading-[1.05] sm:text-6xl lg:text-7xl">{b.title}</h2>
          )}
          {b.title && <div className="gold-rule mt-7" />}
          {b.subtitle && <p className="mt-6 max-w-md text-base leading-relaxed text-ivory/80">{b.subtitle}</p>}
          {b.link_url &&
            (external ? (
              <a href={b.link_url} target="_blank" rel="noopener" className="btn-gold mt-9">Keşfet</a>
            ) : (
              <Link href={b.link_url} className="btn-gold mt-9">Keşfet</Link>
            ))}
        </div>
      </div>
    </div>
  );
}

function Arrow({ side, onClick }: { side: "left" | "right"; onClick: () => void }) {
  const Icon = side === "left" ? ChevronLeft : ChevronRight;
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={side === "left" ? "Önceki banner" : "Sonraki banner"}
      className={`absolute top-1/2 z-10 hidden -translate-y-1/2 ${side === "left" ? "left-4" : "right-4"} h-12 w-12 items-center justify-center border border-gold/40 bg-ink/50 text-gold backdrop-blur transition hover:border-gold hover:bg-ink/80 md:flex`}
    >
      <Icon className="h-5 w-5" strokeWidth={1.2} />
    </button>
  );
}
