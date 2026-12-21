"use client";
import Link from "next/link";
import { Star, Image as ImageIcon } from "lucide-react";
import Image from "next/image";
import { e2p, sp } from "@/utils/replaceNumbers";
import type { IProduct } from "@/models/Product";
import { getProductPricing } from "@/utils/productPricing";
import { useDiscountClock } from "@/hooks/useDiscountClock";
import DiscountCountdown from "@/components/modules/mainPage/DiscountCountdown";
import { Badge } from "@/components/ui/badge";

interface RelatedProduct extends Omit<IProduct, "category" | "discountEndsAt"> {
  discountEndsAt?: Date | string | null;
  category: { _id: string; name: string };
}

interface RelatedProductsProps {
  products: RelatedProduct[];
}

function RelatedProductCard({ product }: { product: RelatedProduct }) {
  const now = useDiscountClock(product.discountEndsAt);
  const pricing = getProductPricing(product, now);

  return (
    <Link
      href={`/product/${product._id}`}
      className="group block h-full rounded-lg outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
    >
      <article className="flex h-full flex-col overflow-hidden rounded-lg border border-border bg-card text-card-foreground shadow-[0_4px_12px_rgba(15,23,42,0.12)] transition duration-300 hover:-translate-y-0.5 hover:shadow-[0_8px_24px_rgba(15,23,42,0.16)] motion-reduce:transform-none motion-reduce:transition-none dark:shadow-none">
        <div className="relative flex aspect-4/3 items-center justify-center overflow-hidden bg-muted">
          {product.images?.length > 0 ? (
            <Image
              src={product.images[0].url}
              alt={product.name}
              fill
              sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
              className="object-cover transition-transform duration-300 group-hover:scale-[1.03] motion-reduce:transition-none"
            />
          ) : (
            <ImageIcon
              aria-hidden="true"
              size={80}
              className="text-muted-foreground"
            />
          )}
          {pricing.hasActiveDiscount && (
            <Badge
              variant="accent"
              className="absolute inset-s-2 top-2 h-7 border-0 shadow-sm"
            >
              {e2p(product.discount)}٪
            </Badge>
          )}
          {pricing.hasActiveDiscount && product.discountEndsAt && (
            <DiscountCountdown
              endsAt={product.discountEndsAt}
              variant="card"
              className="absolute inset-x-2 bottom-2 max-w-none justify-between rounded-lg px-2 py-2 shadow-none"
            />
          )}
        </div>
        <div className="flex grow flex-col p-3 sm:p-4">
          <h3 className="mb-2 line-clamp-2 min-h-10 text-sm font-bold leading-5 text-foreground">
            {product.name}
          </h3>
          <div className="mb-2 flex items-center gap-1">
            <Star
              aria-hidden="true"
              size={11}
              className="fill-warning-soft text-warning-soft"
            />
            <span className="text-xs text-muted-foreground">
              {e2p(product.rating)}
            </span>
          </div>
          {product.stock === 0 ? (
            <Badge variant="destructive" className="self-start">
              ناموجود
            </Badge>
          ) : (
            <>
              {pricing.hasActiveDiscount && (
                <span className="block text-xs text-muted-foreground line-through">
                  {sp(product.price)}
                </span>
              )}
              <span className="mt-auto text-sm font-bold text-foreground">
                {sp(pricing.finalPrice)}
                <span className="mr-1 text-xs font-normal text-muted-foreground">
                  تومان
                </span>
              </span>
            </>
          )}
        </div>
      </article>
    </Link>
  );
}

export default function RelatedProducts({ products }: RelatedProductsProps) {
  if (!products?.length) return null;

  return (
    <section className="rounded-lg border border-border p-4 text-card-foreground shadow-sm">
      <div className="mb-5 flex items-center gap-3">
        <span
          aria-hidden="true"
          className="h-7 w-1.5 rounded-full bg-brand-accent"
        />
        <h2 className="text-xl font-bold text-foreground">محصولات مرتبط</h2>
      </div>
      <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5">
        {products.map((product) => (
          <RelatedProductCard key={product._id} product={product} />
        ))}
      </div>
    </section>
  );
}
