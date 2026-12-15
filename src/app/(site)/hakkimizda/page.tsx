import type { Metadata } from "next";
import Link from "next/link";
import { LaurelMark } from "@/components/ui/logo";
import { Breadcrumbs } from "@/components/layout/breadcrumbs";
import { getCurrentYear, getSettings } from "@/lib/data";
import { whatsappLink } from "@/lib/format";
import { FOUNDED_YEAR, OG_DEFAULTS } from "@/lib/site";

const description = `${FOUNDED_YEAR}'den bu yana süren bir aile geleneği. Defne Kuyumculuk'un hikâyesi.`;

export const metadata: Metadata = {
  title: "Hakkımızda",
  description,
  alternates: { canonical: "/hakkimizda" },
  openGraph: { ...OG_DEFAULTS, title: "Hakkımızda", description, url: "/hakkimizda" },
};

export default async function AboutPage() {
  const [year, settings] = await Promise.all([getCurrentYear(), getSettings()]);
  const years = year - FOUNDED_YEAR;

  return (
    <>
      <div className="container-luxe py-10 lg:py-14">
        <Breadcrumbs items={[{ name: "Hakkımızda", path: "/hakkimizda" }]} />

        <header className="mx-auto mt-10 max-w-3xl text-center">
          <p className="eyebrow">Hikâyemiz</p>
          <h1 className="heading mt-4 text-5xl leading-tight sm:text-6xl">
            Bir aile geleneği, <em className="font-normal text-gold">bir kızın adı</em>
          </h1>
          <div className="gold-rule mx-auto mt-8" />
        </header>

        {/* Hikâye */}
        <section className="mx-auto mt-16 grid max-w-5xl items-center gap-12 md:grid-cols-[1fr_1.4fr] md:gap-16">
          <div className="relative mx-auto flex aspect-square w-full max-w-sm items-center justify-center overflow-hidden border border-line bg-gradient-to-br from-graphite via-coal to-ink">
            <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_45%,rgba(201,164,92,0.16),transparent_65%)]" />
            <LaurelMark className="relative h-40 w-40 text-gold/80" />
            <p className="absolute bottom-6 font-serif text-sm tracking-[0.35em] text-gold/70">{FOUNDED_YEAR}</p>
          </div>

          <div className="space-y-6 text-[15px] leading-[1.9] text-ivory/85">
            <p className="font-serif text-2xl leading-relaxed text-ivory">
              Kuyumculuk bizim için bir meslekten önce bir aile geleneği.
            </p>
            <p>
              {FOUNDED_YEAR} yılından bu yana altını ve pırlantayı aynı özen ve aynı sorumlulukla müşterilerimizle
              buluşturuyoruz. Bir yüzüğün, bir bileziğin çoğu zaman hayatın en özel anlarına eşlik ettiğini biliyor;
              her parçayı bu bilinçle seçiyoruz.
            </p>
            <p>
              Mağazamıza adını veren <strong className="font-semibold text-gold-light">Defne</strong>, kızımızın adı.
              Ona duyduğumuz sevgiyi ve emeği, vitrinimizdeki her parçaya taşımaya çalışıyoruz.
            </p>
            <p>
              Defne aynı zamanda antik çağdan beri zaferin ve onurun simgesi olan ağacın adı. Logomuzdaki defne dalı
              da buradan geliyor: güvenle verilmiş bir sözün ve özenle yapılmış bir işin işareti.
            </p>
          </div>
        </section>

        {/* Rakamlar */}
        <section className="mx-auto mt-24 grid max-w-4xl grid-cols-1 border-y border-line sm:grid-cols-3">
          {[
            { value: String(FOUNDED_YEAR), label: "Kuruluş" },
            { value: `${years}+`, label: "Yıllık tecrübe" },
            { value: "Aile", label: "İşletmesi" },
          ].map((s, i) => (
            <div key={s.label} className={`px-6 py-10 text-center ${i > 0 ? "border-t border-line sm:border-l sm:border-t-0" : ""}`}>
              <p className="heading text-5xl text-gold">{s.value}</p>
              <p className="mt-3 text-[11px] uppercase tracking-[0.25em] text-mist">{s.label}</p>
            </div>
          ))}
        </section>
      </div>

      {/* Davet */}
      <section className="relative isolate mt-10 overflow-hidden border-t border-line">
        <div className="absolute inset-0 -z-10 bg-[radial-gradient(ellipse_50%_80%_at_50%_100%,rgba(201,164,92,0.14),transparent_70%)]" />
        <div className="container-luxe flex flex-col items-center py-24 text-center">
          <p className="eyebrow">Tanışalım</p>
          <h2 className="heading mt-4 max-w-2xl text-4xl sm:text-5xl">
            Sizi mağazamızda <em className="text-gold">ağırlamaktan</em> mutluluk duyarız
          </h2>
          {settings.address && <p className="mt-6 max-w-md text-sm text-mist">{settings.address}</p>}
          <div className="mt-10 flex flex-wrap justify-center gap-4">
            <Link href="/iletisim" className="btn-gold">İletişim Bilgileri</Link>
            {settings.whatsapp && (
              <a href={whatsappLink(settings.whatsapp)} target="_blank" rel="noopener" className="btn-ghost">
                WhatsApp&apos;tan Yazın
              </a>
            )}
          </div>
        </div>
      </section>
    </>
  );
}
