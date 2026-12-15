import type { Metadata } from "next";
import { Clock, Mail, MapPin, MessageCircle, Phone } from "lucide-react";
import { InstagramIcon } from "@/components/ui/instagram-icon";
import { Breadcrumbs } from "@/components/layout/breadcrumbs";
import { MapEmbed } from "@/components/contact/map-embed";
import { JsonLd } from "@/components/seo/json-ld";
import { getSettings } from "@/lib/data";
import { whatsappLink } from "@/lib/format";
import { coordsFromMapUrl, storeLd } from "@/lib/structured-data";
import { OG_DEFAULTS } from "@/lib/site";

const description = "Defne Kuyumculuk iletişim bilgileri: adres, telefon, WhatsApp ve yol tarifi.";

export const metadata: Metadata = {
  title: "İletişim",
  description,
  alternates: { canonical: "/iletisim" },
  openGraph: { ...OG_DEFAULTS, title: "İletişim", description, url: "/iletisim" },
};

/** "https://www.instagram.com/dfnkuyumculuk" → "@dfnkuyumculuk" */
function instagramHandle(url: string) {
  const name = url.replace(/^https?:\/\/(www\.)?instagram\.com\//i, "").split(/[/?#]/)[0];
  return name ? `@${name}` : "Instagram";
}

export default async function ContactPage() {
  const settings = await getSettings();
  const coords = coordsFromMapUrl(settings.map_url);

  const items = [
    settings.address && {
      icon: MapPin,
      label: "Adres",
      value: settings.address,
      href: settings.map_url,
      action: "Yol tarifi al",
      external: true,
    },
    settings.phone && {
      icon: Phone,
      label: "Telefon",
      value: settings.phone,
      href: `tel:${settings.phone.replace(/[\s()]/g, "")}`,
      action: "Hemen ara",
    },
    settings.whatsapp && {
      icon: MessageCircle,
      label: "WhatsApp",
      value: "Ürünler, fiyat ve ölçü için yazın",
      href: whatsappLink(settings.whatsapp),
      action: "Mesaj gönder",
      external: true,
    },
    settings.instagram_url && {
      icon: InstagramIcon,
      label: "Instagram",
      value: instagramHandle(settings.instagram_url),
      href: settings.instagram_url,
      action: "Takip et",
      external: true,
    },
    settings.email && {
      icon: Mail,
      label: "E-posta",
      value: settings.email,
      href: `mailto:${settings.email}`,
      action: "E-posta gönder",
    },
    settings.working_hours && { icon: Clock, label: "Çalışma Saatleri", value: settings.working_hours },
  ].filter(Boolean) as {
    icon: React.ComponentType<{ className?: string; strokeWidth?: number }>;
    label: string;
    value: string;
    href?: string | null;
    action?: string;
    external?: boolean;
  }[];

  return (
    <div className="container-luxe py-10 lg:py-14">
      <JsonLd data={storeLd(settings)} />
      <Breadcrumbs items={[{ name: "İletişim", path: "/iletisim" }]} />

      <header className="mt-8 text-center">
        <p className="eyebrow">Bize Ulaşın</p>
        <h1 className="heading mt-3 text-5xl sm:text-6xl">İletişim</h1>
        <div className="gold-rule mx-auto mt-6" />
        <p className="mx-auto mt-6 max-w-xl text-sm leading-relaxed text-mist">
          Beğendiğiniz bir parça mı var? WhatsApp&apos;tan yazın, telefonla arayın ya da mağazamıza uğrayın.
        </p>
      </header>

      <div className={`mt-14 grid gap-8 ${coords ? "lg:grid-cols-[1fr_1.2fr]" : "mx-auto max-w-2xl"}`}>
        <ul className="divide-y divide-line border border-line">
          {items.map(({ icon: Icon, label, value, href, action, external }) => (
            <li key={label} className="flex items-start gap-5 p-6">
              <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-gold/40">
                <Icon className="h-5 w-5 text-gold" strokeWidth={1.3} />
              </span>
              <div className="min-w-0 flex-1">
                <p className="text-[10px] uppercase tracking-[0.22em] text-mist">{label}</p>
                <p className="mt-1.5 text-[15px] leading-relaxed text-ivory">{value}</p>
                {href && action && (
                  <a
                    href={href}
                    {...(external ? { target: "_blank", rel: "noopener" } : {})}
                    className="mt-2 inline-block text-xs uppercase tracking-[0.18em] text-gold transition hover:text-gold-light"
                  >
                    {action} →
                  </a>
                )}
              </div>
            </li>
          ))}
          {items.length === 0 && <li className="p-6 text-sm text-mist">İletişim bilgileri yakında eklenecek.</li>}
        </ul>

        {coords && <MapEmbed latitude={coords.latitude} longitude={coords.longitude} mapUrl={settings.map_url} />}
      </div>

      {settings.whatsapp && (
        <p className="mx-auto mt-10 max-w-2xl text-center text-xs leading-relaxed text-mist">
          İpucu: Bir ürün hakkında soru sormak için ürün sayfasındaki <span className="text-gold">WhatsApp&apos;tan Sor</span>{" "}
          butonunu kullanabilirsiniz; mesajınız ürün adı ve koduyla birlikte gelir.
        </p>
      )}
    </div>
  );
}
