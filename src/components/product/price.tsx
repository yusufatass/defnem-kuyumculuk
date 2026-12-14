import { discountPercent, formatTL } from "@/lib/format";
import type { Product } from "@/lib/types";

type PriceProduct = Pick<Product, "price" | "sale_price" | "show_price">;

/** Ürün fiyatı: indirimliyse eski fiyat üstü çizili; gizliyse "Fiyat için sorunuz". */
export function Price({ product, size = "sm" }: { product: PriceProduct; size?: "sm" | "lg" }) {
  const lg = size === "lg";

  if (!product.show_price || product.price == null) {
    return (
      <p className={`uppercase text-gold ${lg ? "text-sm tracking-[0.22em]" : "text-xs tracking-[0.18em]"}`}>
        Fiyat için sorunuz
      </p>
    );
  }

  const onSale = product.sale_price != null && product.sale_price < product.price;
  const discount = discountPercent(product);

  return (
    <p className={`flex flex-wrap items-baseline gap-x-3 gap-y-1 ${lg ? "" : "justify-center gap-x-2 text-sm"}`}>
      {onSale && <span className={`text-mist line-through ${lg ? "text-lg" : ""}`}>{formatTL(product.price)}</span>}
      <span className={lg ? "font-serif text-4xl text-gold" : "font-semibold text-gold"}>
        {formatTL(onSale ? product.sale_price! : product.price)}
      </span>
      {lg && discount && (
        <span className="self-center bg-gold px-2 py-1 text-[10px] font-semibold uppercase tracking-[0.18em] text-ink">
          %{discount} indirim
        </span>
      )}
    </p>
  );
}
