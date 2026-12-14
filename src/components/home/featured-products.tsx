import Link from "next/link";
import { ProductCard } from "@/components/product/product-card";
import { SectionTitle } from "./category-showcase";
import type { Product } from "@/lib/types";

export function FeaturedProducts({ products }: { products: Product[] }) {
  if (products.length === 0) return null;

  return (
    <section className="border-y border-line bg-coal/50 py-24">
      <div className="container-luxe">
        <SectionTitle eyebrow="Öne Çıkanlar" title="Vitrindekiler" />
        <div className="mt-14 grid grid-cols-2 gap-x-5 gap-y-12 lg:grid-cols-4">
          {products.map((p) => (
            <ProductCard key={p.id} product={p} />
          ))}
        </div>
        <div className="mt-16 text-center">
          <Link href="/kategori/pirlanta" className="btn-ghost">Tüm Ürünler</Link>
        </div>
      </div>
    </section>
  );
}
