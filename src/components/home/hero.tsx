import Link from "next/link";
import { LaurelMark } from "@/components/ui/logo";

export function Hero() {
  return (
    <section className="relative isolate overflow-hidden border-b border-line">
      {/* Altın ışıltı arka plan — gerçek kampanya görseli gelince banners tablosundan beslenecek */}
      <div className="absolute inset-0 -z-10 bg-[radial-gradient(ellipse_60%_55%_at_70%_40%,rgba(201,164,92,0.18),transparent_70%)]" />
      <div className="absolute inset-0 -z-10 bg-[radial-gradient(ellipse_40%_40%_at_15%_90%,rgba(201,164,92,0.08),transparent_70%)]" />
      <LaurelMark className="absolute -right-24 top-1/2 -z-10 h-[38rem] w-[38rem] -translate-y-1/2 text-gold/[0.06]" />

      <div className="container-luxe flex min-h-[78vh] flex-col justify-center py-24">
        <p className="eyebrow">Altın · Pırlanta · Alyans</p>
        <h1 className="heading mt-6 max-w-3xl text-5xl leading-[1.05] sm:text-7xl lg:text-8xl">
          Işıltının <em className="font-normal text-gold">en zarif</em> hali
        </h1>
        <div className="gold-rule mt-8" />
        <p className="mt-8 max-w-md text-base leading-relaxed text-mist">
          Her parçası özenle seçilmiş altın ve pırlanta koleksiyonlarımızı keşfedin;
          size en çok yakışanı birlikte bulalım.
        </p>
        <div className="mt-10 flex flex-wrap gap-4">
          <Link href="/kategori/pirlanta" className="btn-gold">Pırlantayı Keşfet</Link>
          <Link href="/kategori/altin" className="btn-ghost">Altın Koleksiyonu</Link>
        </div>
      </div>
    </section>
  );
}
