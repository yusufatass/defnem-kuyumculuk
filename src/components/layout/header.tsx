"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { ChevronDown, Menu, Phone, Search, X } from "lucide-react";
import { Logo } from "@/components/ui/logo";
import type { CategoryWithChildren, SiteSettings } from "@/lib/types";
import { whatsappLink } from "@/lib/format";

interface Props {
  categories: CategoryWithChildren[];
  settings: SiteSettings;
}

const extraLinks = [
  { href: "/koleksiyonlar", label: "Koleksiyonlar" },
  { href: "/rehber", label: "Rehber" },
  { href: "/hakkimizda", label: "Hakkımızda" },
  { href: "/iletisim", label: "İletişim" },
];

export function Header({ categories, settings }: Props) {
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [openMega, setOpenMega] = useState<string | null>(null);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    document.body.style.overflow = mobileOpen ? "hidden" : "";
  }, [mobileOpen]);

  return (
    <header className="sticky top-0 z-50">
      {/* Üst bilgi şeridi */}
      <div className="hidden border-b border-line bg-ink text-[11px] tracking-wider text-mist md:block">
        <div className="container-luxe flex h-9 items-center justify-between">
          <span>{settings.working_hours}</span>
          <div className="flex items-center gap-6">
            {settings.phone && (
              <a href={`tel:${settings.phone.replace(/\s|\(|\)/g, "")}`} className="flex items-center gap-1.5 hover:text-gold">
                <Phone className="h-3 w-3" /> {settings.phone}
              </a>
            )}
            <a href={whatsappLink(settings.whatsapp)} target="_blank" rel="noopener" className="hover:text-gold">
              WhatsApp Destek
            </a>
          </div>
        </div>
      </div>

      {/* Ana bar */}
      <div
        className={`border-b transition-colors duration-300 ${
          scrolled ? "border-line bg-ink/90 backdrop-blur-md" : "border-transparent bg-ink"
        }`}
        onMouseLeave={() => setOpenMega(null)}
      >
        <div className="container-luxe flex h-20 items-center justify-between gap-6">
          <button
            className="text-ivory lg:hidden"
            onClick={() => setMobileOpen(true)}
            aria-label="Menüyü aç"
          >
            <Menu className="h-6 w-6" />
          </button>

          <Logo />

          <nav className="hidden items-center gap-8 lg:flex" aria-label="Ana menü">
            {categories.map((cat) => (
              <div key={cat.id} onMouseEnter={() => setOpenMega(cat.children.length ? cat.id : null)}>
                <Link
                  href={`/kategori/${cat.slug}`}
                  className={`flex items-center gap-1 py-7 text-[12px] font-medium uppercase tracking-[0.18em] transition hover:text-gold ${
                    openMega === cat.id ? "text-gold" : "text-ivory/90"
                  }`}
                >
                  {cat.name}
                  {cat.children.length > 0 && <ChevronDown className="h-3 w-3 opacity-60" />}
                </Link>
              </div>
            ))}
            {extraLinks.slice(0, 1).map((l) => (
              <Link
                key={l.href}
                href={l.href}
                onMouseEnter={() => setOpenMega(null)}
                className="py-7 text-[12px] font-medium uppercase tracking-[0.18em] text-ivory/90 transition hover:text-gold"
              >
                {l.label}
              </Link>
            ))}
          </nav>

          <div className="flex items-center gap-5">
            <Link href="/ara" aria-label="Ara" className="text-ivory/90 transition hover:text-gold">
              <Search className="h-5 w-5" />
            </Link>
          </div>
        </div>

        {/* Mega menü */}
        {categories.map(
          (cat) =>
            openMega === cat.id && (
              <div key={cat.id} className="absolute inset-x-0 hidden border-b border-line bg-coal/95 backdrop-blur-md lg:block">
                <div className="container-luxe grid grid-cols-12 gap-10 py-10">
                  <div className="col-span-3">
                    <p className="eyebrow">Koleksiyon</p>
                    <h3 className="heading mt-3 text-4xl">{cat.name}</h3>
                    <Link href={`/kategori/${cat.slug}`} className="mt-6 inline-block text-xs uppercase tracking-[0.2em] text-gold hover:text-gold-light">
                      Tümünü Keşfet →
                    </Link>
                  </div>
                  <ul className="col-span-5 grid grid-cols-2 content-start gap-x-10 gap-y-5 pt-2">
                    {cat.children.map((child) => (
                      <li key={child.id}>
                        <Link
                          href={`/kategori/${child.slug}`}
                          className="font-serif text-xl text-ivory/80 transition hover:pl-1 hover:text-gold"
                        >
                          {child.name}
                        </Link>
                      </li>
                    ))}
                  </ul>
                  <div className="col-span-4 flex aspect-[4/3] items-end bg-gradient-to-br from-graphite via-coal to-ink p-6 ring-1 ring-line">
                    <div>
                      <p className="eyebrow">Yeni Sezon</p>
                      <p className="heading mt-2 text-2xl">{cat.name} seçkisi</p>
                    </div>
                  </div>
                </div>
              </div>
            ),
        )}
      </div>

      {/* Mobil menü */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <div className="absolute inset-0 bg-black/70" onClick={() => setMobileOpen(false)} />
          <div className="absolute inset-y-0 left-0 flex w-[85%] max-w-sm flex-col overflow-y-auto bg-coal">
            <div className="flex h-20 items-center justify-between border-b border-line px-5">
              <Logo />
              <button onClick={() => setMobileOpen(false)} aria-label="Menüyü kapat">
                <X className="h-6 w-6 text-ivory" />
              </button>
            </div>
            <nav className="flex-1 px-5 py-4">
              {categories.map((cat) => (
                <details key={cat.id} className="group border-b border-line">
                  <summary className="flex cursor-pointer list-none items-center justify-between py-4 font-serif text-xl">
                    {cat.name}
                    {cat.children.length > 0 && (
                      <ChevronDown className="h-4 w-4 text-gold transition group-open:rotate-180" />
                    )}
                  </summary>
                  <ul className="space-y-3 pb-4 pl-3">
                    <li>
                      <Link href={`/kategori/${cat.slug}`} onClick={() => setMobileOpen(false)} className="text-sm text-gold">
                        Tümünü Gör
                      </Link>
                    </li>
                    {cat.children.map((child) => (
                      <li key={child.id}>
                        <Link href={`/kategori/${child.slug}`} onClick={() => setMobileOpen(false)} className="text-sm text-ivory/80">
                          {child.name}
                        </Link>
                      </li>
                    ))}
                  </ul>
                </details>
              ))}
              {extraLinks.map((l) => (
                <Link
                  key={l.href}
                  href={l.href}
                  onClick={() => setMobileOpen(false)}
                  className="block border-b border-line py-4 font-serif text-xl"
                >
                  {l.label}
                </Link>
              ))}
            </nav>
          </div>
        </div>
      )}
    </header>
  );
}
