import Link from "next/link";
import { Clock, Mail, MapPin, Phone } from "lucide-react";
import { LaurelMark } from "@/components/ui/logo";
import type { CategoryWithChildren, SiteSettings } from "@/lib/types";
import { getCurrentYear } from "@/lib/data";

interface Props {
  categories: CategoryWithChildren[];
  settings: SiteSettings;
}

const corporate = [
  { href: "/hakkimizda", label: "Hakkımızda" },
  { href: "/koleksiyonlar", label: "Koleksiyonlar" },
  { href: "/rehber", label: "Mücevher Rehberi" },
  { href: "/iletisim", label: "İletişim" },
];

const help = [
  { href: "/rehber/yuzuk-olcusu", label: "Yüzük Ölçüsü" },
  { href: "/rehber/ayar-farki", label: "Ayar Farkları" },
  { href: "/sss", label: "Sıkça Sorulan Sorular" },
  { href: "/kvkk", label: "KVKK Aydınlatma Metni" },
  { href: "/cerez-politikasi", label: "Çerez Politikası" },
];

export async function Footer({ categories, settings }: Props) {
  const year = await getCurrentYear();

  return (
    <footer className="mt-auto border-t border-line bg-coal">
      <div className="container-luxe grid gap-12 py-16 md:grid-cols-2 lg:grid-cols-12">
        <div className="lg:col-span-4">
          <div className="flex items-center gap-3">
            <LaurelMark className="h-9 w-9 text-gold" />
            <span className="font-serif text-3xl tracking-[0.18em]">DEFNEM</span>
          </div>
          <p className="mt-5 max-w-xs text-sm leading-relaxed text-mist">
            Ustalıkla işlenen altın ve pırlantayı, size özel anlara dönüştürüyoruz.
          </p>
          {settings.instagram_url && (
            <a
              href={settings.instagram_url}
              target="_blank"
              rel="noopener"
              className="mt-6 inline-flex h-10 w-10 items-center justify-center border border-line text-mist transition hover:border-gold hover:text-gold"
              aria-label="Instagram"
            >
              <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden>
                <rect x="3" y="3" width="18" height="18" rx="5" />
                <circle cx="12" cy="12" r="4" />
                <circle cx="17.5" cy="6.5" r="0.8" fill="currentColor" />
              </svg>
            </a>
          )}
        </div>

        <FooterCol title="Kategoriler" className="lg:col-span-2">
          {categories.map((c) => (
            <FooterLink key={c.id} href={`/kategori/${c.slug}`}>{c.name}</FooterLink>
          ))}
        </FooterCol>

        <FooterCol title="Kurumsal" className="lg:col-span-2">
          {corporate.map((l) => <FooterLink key={l.href} href={l.href}>{l.label}</FooterLink>)}
        </FooterCol>

        <FooterCol title="Mağazamız" className="lg:col-span-4">
          <ul className="space-y-3 text-sm text-mist">
            {settings.address && (
              <li className="flex gap-3"><MapPin className="mt-0.5 h-4 w-4 shrink-0 text-gold" />{settings.address}</li>
            )}
            {settings.working_hours && (
              <li className="flex gap-3"><Clock className="mt-0.5 h-4 w-4 shrink-0 text-gold" />{settings.working_hours}</li>
            )}
            {settings.phone && (
              <li className="flex gap-3"><Phone className="mt-0.5 h-4 w-4 shrink-0 text-gold" />{settings.phone}</li>
            )}
            {settings.email && (
              <li className="flex gap-3"><Mail className="mt-0.5 h-4 w-4 shrink-0 text-gold" />{settings.email}</li>
            )}
          </ul>
        </FooterCol>
      </div>

      <div className="border-t border-line">
        <div className="container-luxe flex flex-col gap-4 py-6 text-xs text-mist md:flex-row md:items-center md:justify-between">
          <p>© {year} Defnem Kuyumculuk. Tüm hakları saklıdır.</p>
          <ul className="flex flex-wrap gap-x-6 gap-y-2">
            {help.map((l) => (
              <li key={l.href}><Link href={l.href} className="hover:text-gold">{l.label}</Link></li>
            ))}
          </ul>
        </div>
      </div>
    </footer>
  );
}

function FooterCol({ title, className, children }: { title: string; className?: string; children: React.ReactNode }) {
  return (
    <div className={className}>
      <h4 className="eyebrow mb-5">{title}</h4>
      <div className="flex flex-col gap-3">{children}</div>
    </div>
  );
}

function FooterLink({ href, children }: { href: string; children: React.ReactNode }) {
  return (
    <Link href={href} className="text-sm text-mist transition hover:text-gold">
      {children}
    </Link>
  );
}
