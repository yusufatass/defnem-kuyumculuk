import type { Metadata } from "next";
import Link from "next/link";
import { ChevronRight } from "lucide-react";
import { CollectionCard } from "@/components/collection/collection-card";
import { getCollections } from "@/lib/data";

export const metadata: Metadata = {
  title: "Koleksiyonlar",
  description: "Defne Kuyumculuk'un özenle hazırlanmış altın ve pırlanta koleksiyonları.",
  alternates: { canonical: "/koleksiyonlar" },
};

export default async function CollectionsPage() {
  const collections = await getCollections();

  return (
    <div className="container-luxe py-10 lg:py-14">
      <nav aria-label="Sayfa konumu" className="text-xs text-mist">
        <ol className="flex items-center gap-1.5">
          <li><Link href="/" className="hover:text-gold">Anasayfa</Link></li>
          <li className="flex items-center gap-1.5">
            <ChevronRight className="h-3 w-3" />
            <span aria-current="page" className="text-ivory/80">Koleksiyonlar</span>
          </li>
        </ol>
      </nav>

      <header className="mt-8 text-center">
        <p className="eyebrow">Seçkiler</p>
        <h1 className="heading mt-3 text-5xl sm:text-6xl">Koleksiyonlar</h1>
        <div className="gold-rule mx-auto mt-6" />
        <p className="mx-auto mt-6 max-w-xl text-sm leading-relaxed text-mist">
          Bir hikâye etrafında bir araya getirdiğimiz parçalar. Size en çok yakışanı birlikte bulalım.
        </p>
      </header>

      {collections.length > 0 ? (
        <div className="mt-14 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {collections.map((c) => (
            <CollectionCard key={c.id} collection={c} />
          ))}
        </div>
      ) : (
        <div className="mt-14 border border-line py-20 text-center">
          <p className="heading text-3xl">Yakında</p>
          <p className="mt-3 text-sm text-mist">Yeni koleksiyonlarımız hazırlanıyor.</p>
          <Link href="/kategori/pirlanta" className="btn-ghost mt-8">Pırlantayı Keşfet</Link>
        </div>
      )}
    </div>
  );
}
