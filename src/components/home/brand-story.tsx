import { Gem, HandHeart, Sparkles } from "lucide-react";
import { whatsappLink } from "@/lib/format";
import type { SiteSettings } from "@/lib/types";

// Metinler örnektir — işletmenin gerçek hizmetlerine göre düzenle.
const pillars = [
  { icon: Gem, title: "Seçkin Taşlar", text: "Her pırlantanın özelliklerini şeffafça paylaşıyoruz." },
  { icon: Sparkles, title: "Usta İşçilik", text: "Altını titizlikle işliyor, her detayı elden geçiriyoruz." },
  { icon: HandHeart, title: "Kişisel İlgi", text: "Ölçüden tasarıma, karar anınızda yanınızdayız." },
];

export function BrandStory({ settings }: { settings: SiteSettings }) {
  return (
    <>
      <section className="container-luxe grid gap-12 py-24 md:grid-cols-3">
        {pillars.map(({ icon: Icon, title, text }) => (
          <div key={title} className="text-center">
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full border border-gold/40">
              <Icon className="h-6 w-6 text-gold" strokeWidth={1.2} />
            </div>
            <h3 className="heading mt-6 text-2xl">{title}</h3>
            <p className="mx-auto mt-3 max-w-xs text-sm leading-relaxed text-mist">{text}</p>
          </div>
        ))}
      </section>

      <section className="relative isolate overflow-hidden border-t border-line">
        <div className="absolute inset-0 -z-10 bg-[radial-gradient(ellipse_50%_80%_at_50%_100%,rgba(201,164,92,0.14),transparent_70%)]" />
        <div className="container-luxe flex flex-col items-center py-24 text-center">
          <p className="eyebrow">Mağazamızı Ziyaret Edin</p>
          <h2 className="heading mt-4 max-w-2xl text-4xl sm:text-5xl">
            Beğendiğiniz parçayı <em className="text-gold">yakından</em> görün
          </h2>
          {settings.address && <p className="mt-6 text-sm text-mist">{settings.address}</p>}
          <div className="mt-10 flex flex-wrap justify-center gap-4">
            <a href={whatsappLink(settings.whatsapp)} target="_blank" rel="noopener" className="btn-gold">
              WhatsApp&apos;tan Yazın
            </a>
            {settings.map_url && (
              <a href={settings.map_url} target="_blank" rel="noopener" className="btn-ghost">
                Yol Tarifi
              </a>
            )}
          </div>
        </div>
      </section>
    </>
  );
}
