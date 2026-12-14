import Link from "next/link";
import { CollectionCard } from "@/components/collection/collection-card";
import { SectionTitle } from "./category-showcase";
import type { CollectionWithCount } from "@/lib/data";

/** Anasayfada ilk 3 koleksiyon; hiç yoksa bölüm görünmez. */
export function CollectionStrip({ collections }: { collections: CollectionWithCount[] }) {
  if (collections.length === 0) return null;

  return (
    <section className="container-luxe py-24">
      <SectionTitle eyebrow="Koleksiyonlar" title="Özenle hazırlanmış seçkiler" />
      <div className="mt-14 grid gap-5 md:grid-cols-3">
        {collections.slice(0, 3).map((c) => (
          <CollectionCard key={c.id} collection={c} />
        ))}
      </div>
      {collections.length > 3 && (
        <div className="mt-12 text-center">
          <Link href="/koleksiyonlar" className="btn-ghost">Tüm Koleksiyonlar</Link>
        </div>
      )}
    </section>
  );
}
