import Image from "next/image";
import Link from "next/link";
import type { CategoryWithChildren } from "@/lib/types";

/** İlk iki ana kategori büyük, diğerleri küçük kutucuk. */
export function CategoryShowcase({ categories }: { categories: CategoryWithChildren[] }) {
  const [first, second, ...rest] = categories;

  return (
    <section className="container-luxe py-24">
      <SectionTitle eyebrow="Kategoriler" title="Size özel seçkiler" />

      <div className="mt-14 grid gap-5 md:grid-cols-2">
        {[first, second].filter(Boolean).map((c) => (
          <Tile key={c.id} category={c} large />
        ))}
      </div>

      {rest.length > 0 && (
        <div className="mt-5 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {rest.map((c) => (
            <Tile key={c.id} category={c} />
          ))}
        </div>
      )}
    </section>
  );
}

function Tile({ category, large }: { category: CategoryWithChildren; large?: boolean }) {
  return (
    <Link
      href={`/kategori/${category.slug}`}
      className={`group relative flex items-end overflow-hidden bg-gradient-to-br from-graphite via-coal to-ink ring-1 ring-line transition hover:ring-gold/50 ${
        large ? "aspect-[4/3] md:aspect-[5/4]" : "aspect-[16/9]"
      }`}
    >
      {category.image_url && (
        <Image
          src={category.image_url}
          alt={category.name}
          fill
          sizes={large ? "50vw" : "33vw"}
          className="object-cover opacity-70 transition duration-700 group-hover:scale-105 group-hover:opacity-90"
        />
      )}
      <div className="absolute inset-0 bg-gradient-to-t from-ink via-ink/20 to-transparent" />
      <div className="relative p-8">
        {large && category.children.length > 0 && (
          <p className="eyebrow mb-3">{category.children.length} alt kategori</p>
        )}
        <h3 className={`heading ${large ? "text-5xl" : "text-3xl"}`}>{category.name}</h3>
        <span className="mt-4 inline-block text-[11px] uppercase tracking-[0.25em] text-gold opacity-80 transition group-hover:translate-x-1 group-hover:opacity-100">
          Keşfet →
        </span>
      </div>
    </Link>
  );
}

export function SectionTitle({ eyebrow, title }: { eyebrow: string; title: string }) {
  return (
    <div className="flex flex-col items-center text-center">
      <p className="eyebrow">{eyebrow}</p>
      <h2 className="heading mt-4 text-4xl sm:text-5xl">{title}</h2>
      <div className="gold-rule mt-6" />
    </div>
  );
}
