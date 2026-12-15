import Image from "next/image";
import Link from "next/link";
import type { CategoryWithChildren } from "@/lib/types";

/**
 * Küçük kutuların satırlara dağılımı: 3'lü satırlar; son satırda tek kutu kalacaksa
 * son iki satır 2+2 olur, böylece hiçbir satırda boşluk kalmaz. 4 → [2,2], 5 → [3,2], 7 → [3,2,2]
 */
export function rowSizes(n: number): number[] {
  if (n <= 3) return n > 0 ? [n] : [];
  const rows: number[] = Array(Math.floor(n / 3)).fill(3);
  if (n % 3 === 2) rows.push(2);
  if (n % 3 === 1) rows.splice(-1, 1, 2, 2);
  return rows;
}

// Geniş ekranda 6 sütunlu ızgara: satırdaki kutu sayısına göre genişlik
const LG_SPAN: Record<number, string> = { 1: "lg:col-span-6", 2: "lg:col-span-3", 3: "lg:col-span-2" };
const LG_WIDTH: Record<number, string> = { 1: "100vw", 2: "50vw", 3: "33vw" };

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
        <div className="mt-5 grid gap-5 sm:grid-cols-2 lg:grid-cols-6">
          {rowSizes(rest.length).flatMap((size, row, rows) => {
            const start = rows.slice(0, row).reduce((a, b) => a + b, 0);
            return rest.slice(start, start + size).map((c, i) => {
              // Tablette 2 sütun: tek sayıda kutu varsa sonuncusu tam genişlik
              const lastOdd = rest.length % 2 === 1 && start + i === rest.length - 1;
              return (
                <Tile
                  key={c.id}
                  category={c}
                  className={`${LG_SPAN[size]} ${lastOdd ? "sm:col-span-2" : ""}`}
                  sizes={`(max-width: 640px) 100vw, (max-width: 1024px) ${lastOdd ? "100vw" : "50vw"}, ${LG_WIDTH[size]}`}
                />
              );
            });
          })}
        </div>
      )}
    </section>
  );
}

function Tile({
  category,
  large,
  className = "",
  sizes,
}: {
  category: CategoryWithChildren;
  large?: boolean;
  className?: string;
  sizes?: string;
}) {
  return (
    <Link
      href={`/kategori/${category.slug}`}
      className={`group relative flex items-end overflow-hidden bg-gradient-to-br from-graphite via-coal to-ink ring-1 ring-line transition hover:ring-gold/50 ${
        large ? "aspect-[4/3] md:aspect-[5/4]" : "h-52 lg:h-60"
      } ${className}`}
    >
      {category.image_url && (
        <Image
          src={category.image_url}
          alt={category.name}
          fill
          sizes={sizes ?? (large ? "(max-width: 768px) 100vw, 50vw" : "33vw")}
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
