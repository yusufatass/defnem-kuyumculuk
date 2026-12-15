"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { BookOpen, ExternalLink, FolderTree, Gem, Images, Layers, LayoutDashboard, LogOut, Menu, Settings, X } from "lucide-react";
import { LaurelMark } from "@/components/ui/logo";
import { signOut } from "@/app/admin/auth-actions";

const links = [
  { href: "/admin", label: "Genel Bakış", icon: LayoutDashboard, exact: true },
  { href: "/admin/urunler", label: "Ürünler", icon: Gem },
  { href: "/admin/kategoriler", label: "Kategoriler", icon: FolderTree },
  { href: "/admin/koleksiyonlar", label: "Koleksiyonlar", icon: Layers },
  { href: "/admin/bannerlar", label: "Bannerlar", icon: Images },
  { href: "/admin/rehber", label: "Rehber", icon: BookOpen },
  { href: "/admin/ayarlar", label: "Site Ayarları", icon: Settings },
];

export function AdminSidebar({ email }: { email: string }) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);

  const nav = (
    <>
      <Link href="/admin" className="flex items-center gap-3 px-6 py-6" onClick={() => setOpen(false)}>
        <LaurelMark className="h-7 w-7 text-gold" />
        <span className="flex flex-col leading-none">
          <span className="font-serif text-xl tracking-[0.18em]">DEFNE</span>
          <span className="mt-1 text-[9px] uppercase tracking-[0.35em] text-gold">Panel</span>
        </span>
      </Link>

      <nav className="flex-1 space-y-1 px-3">
        {links.map(({ href, label, icon: Icon, exact }) => {
          const active = exact ? pathname === href : pathname.startsWith(href);
          return (
            <Link
              key={href}
              href={href}
              onClick={() => setOpen(false)}
              className={`flex items-center gap-3 px-3 py-2.5 text-sm transition ${
                active ? "bg-gold/10 text-gold" : "text-ivory/70 hover:bg-graphite hover:text-ivory"
              }`}
            >
              <Icon className="h-4 w-4" strokeWidth={1.6} />
              {label}
            </Link>
          );
        })}
      </nav>

      <div className="space-y-1 border-t border-line p-3">
        <Link href="/" target="_blank" className="flex items-center gap-3 px-3 py-2.5 text-sm text-ivory/70 hover:text-gold">
          <ExternalLink className="h-4 w-4" strokeWidth={1.6} /> Siteyi Gör
        </Link>
        <form action={signOut}>
          <button className="flex w-full items-center gap-3 px-3 py-2.5 text-sm text-ivory/70 hover:text-red-400">
            <LogOut className="h-4 w-4" strokeWidth={1.6} /> Çıkış Yap
          </button>
        </form>
        <p className="truncate px-3 pt-2 text-[11px] text-mist">{email}</p>
      </div>
    </>
  );

  return (
    <>
      {/* Mobil üst bar */}
      <div className="fixed inset-x-0 top-0 z-40 flex h-14 items-center justify-between border-b border-line bg-coal px-4 lg:hidden">
        <span className="font-serif text-lg tracking-[0.18em]">DEFNE <span className="text-xs text-gold">Panel</span></span>
        <button onClick={() => setOpen(true)} aria-label="Menü"><Menu className="h-5 w-5" /></button>
      </div>
      <div className="h-14 lg:hidden" />

      {open && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <div className="absolute inset-0 bg-black/70" onClick={() => setOpen(false)} />
          <aside className="absolute inset-y-0 left-0 flex w-64 flex-col bg-coal">
            <button onClick={() => setOpen(false)} className="absolute right-4 top-6" aria-label="Kapat"><X className="h-5 w-5" /></button>
            {nav}
          </aside>
        </div>
      )}

      <aside className="sticky top-0 hidden h-screen w-64 shrink-0 flex-col border-r border-line bg-coal lg:flex">{nav}</aside>
    </>
  );
}
