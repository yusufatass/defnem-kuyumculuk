import Image from "next/image";
import Link from "next/link";
import { Layers } from "lucide-react";
import type { CollectionWithCount } from "@/lib/data";

export function CollectionCard({ collection: c, sizes = "(max-width: 768px) 100vw, 33vw" }: { collection: CollectionWithCount; sizes?: string }) {
  return (
    <Link
      href={`/koleksiyonlar/${c.slug}`}
      className="group relative flex aspect-[4/5] items-end overflow-hidden bg-gradient-to-br from-graphite via-coal to-ink ring-1 ring-line transition hover:ring-gold/50"
    >
      {c.cover_url ? (
        <Image
          src={c.cover_url}
          alt={c.name}
          fill
          sizes={sizes}
          className="object-cover opacity-80 transition duration-700 group-hover:scale-105 group-hover:opacity-95"
        />
      ) : (
        <Layers className="absolute left-1/2 top-[40%] h-16 w-16 -translate-x-1/2 -translate-y-1/2 text-gold/20" strokeWidth={0.7} />
      )}
      <div className="absolute inset-0 bg-gradient-to-t from-ink via-ink/30 to-transparent" />
      <div className="relative p-7">
        <p className="eyebrow">{c.product_count} parça</p>
        <h3 className="heading mt-3 text-3xl leading-tight">{c.name}</h3>
        {c.description && <p className="mt-3 line-clamp-2 text-sm text-mist">{c.description}</p>}
        <span className="mt-5 inline-block text-[11px] uppercase tracking-[0.25em] text-gold opacity-80 transition group-hover:translate-x-1 group-hover:opacity-100">
          Koleksiyonu Gör →
        </span>
      </div>
    </Link>
  );
}
