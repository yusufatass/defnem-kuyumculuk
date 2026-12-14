import Image from "next/image";
import Link from "next/link";
import { Gem } from "lucide-react";
import { discountPercent, formatTL, metalSummary } from "@/lib/format";
import type { Product } from "@/lib/types";

export function ProductCard({ product }: { product: Product }) {
  const images = [...(product.product_images ?? [])].sort(
    (a, b) => Number(b.is_cover) - Number(a.is_cover) || a.sort_order - b.sort_order,
  );
  const [cover, hover] = images;
  const discount = discountPercent(product);

  return (
    <Link href={`/urun/${product.slug}`} className="group block">
      <div className="relative aspect-square overflow-hidden bg-gradient-to-br from-graphite via-coal to-ink ring-1 ring-line transition group-hover:ring-gold/40">
        {cover ? (
          <>
            <Image
              src={cover.url}
              alt={cover.alt ?? product.name}
              fill
              sizes="(max-width: 768px) 50vw, 25vw"
              className="object-cover transition duration-700 group-hover:scale-105"
            />
            {hover && (
              <Image
                src={hover.url}
                alt=""
                fill
                sizes="(max-width: 768px) 50vw, 25vw"
                className="object-cover opacity-0 transition duration-700 group-hover:opacity-100"
              />
            )}
          </>
        ) : (
          <div className="flex h-full items-center justify-center">
            <Gem className="h-12 w-12 text-gold/30 transition duration-700 group-hover:scale-110 group-hover:text-gold/50" strokeWidth={0.8} />
          </div>
        )}

        <div className="absolute left-3 top-3 flex flex-col gap-1.5">
          {product.is_new && <Badge>Yeni</Badge>}
          {discount && product.show_price && <Badge solid>%{discount}</Badge>}
          {product.stock_status === "siparise_ozel" && <Badge>Siparişe Özel</Badge>}
        </div>
      </div>

      <div className="mt-4 space-y-1.5 text-center">
        <p className="text-[10px] uppercase tracking-[0.2em] text-mist">{metalSummary(product)}</p>
        <h3 className="font-serif text-lg leading-snug text-ivory transition group-hover:text-gold-light">
          {product.name}
        </h3>
        <Price product={product} />
      </div>
    </Link>
  );
}

function Price({ product }: { product: Product }) {
  if (!product.show_price || product.price == null) {
    return <p className="text-xs uppercase tracking-[0.18em] text-gold">Fiyat için sorunuz</p>;
  }
  const onSale = product.sale_price != null && product.sale_price < product.price;
  return (
    <p className="flex items-baseline justify-center gap-2 text-sm">
      {onSale && <span className="text-mist line-through">{formatTL(product.price)}</span>}
      <span className="font-semibold text-gold">{formatTL(onSale ? product.sale_price! : product.price)}</span>
    </p>
  );
}

function Badge({ children, solid }: { children: React.ReactNode; solid?: boolean }) {
  return (
    <span
      className={`px-2 py-1 text-[9px] font-semibold uppercase tracking-[0.18em] ${
        solid ? "bg-gold text-ink" : "border border-gold/50 bg-ink/70 text-gold backdrop-blur"
      }`}
    >
      {children}
    </span>
  );
}
