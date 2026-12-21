"use client";

import Image from "next/image";
import Link from "next/link";
import { Image as ImageIcon, Star } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { e2p, sp } from "@/utils/replaceNumbers";
import type { IProduct } from "@/models/Product";
import DiscountCountdown from "@/components/modules/mainPage/DiscountCountdown";
import { getProductPricing } from "@/utils/productPricing";
import { useDiscountClock } from "@/hooks/useDiscountClock";

interface ProductCardProps {
  product: IProduct & { category?: { name?: string } | string };
}

function ProductCard({ product }: ProductCardProps) {
  const now = useDiscountClock(product.discountEndsAt);
  const pricing = getProductPricing(product, now);
  const categoryName =
    typeof product.category === "object" ? product.category?.name : undefined;

  return (
    <Link
      href={`/product/${product._id}`}
      className="group block h-full rounded-lg outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
    >
      <article className="flex h-full flex-col overflow-hidden rounded-lg border border-border bg-card p-3 text-card-foreground shadow-[0_4px_12px_rgba(15,23,42,0.12)] transition duration-300 hover:-translate-y-0.5 hover:shadow-[0_8px_24px_rgba(15,23,42,0.16)] motion-reduce:transform-none motion-reduce:transition-none dark:shadow-none sm:p-4">
        <div className="relative aspect-square w-full overflow-hidden rounded-md bg-muted">
          {product.images.length > 0 ? (
            <Image
              src={product.images[0].url}
              alt={product.name}
              fill
              sizes="(max-width: 640px) 45vw, (max-width: 1200px) 45vw, 420px"
              className="object-cover transition-transform duration-300 group-hover:scale-[1.03] motion-reduce:transition-none"
            />
          ) : (
            <div className="flex h-full items-center justify-center text-muted-foreground">
              <ImageIcon aria-hidden="true" className="size-10" />
            </div>
          )}

          {pricing.hasActiveDiscount && (
            <Badge
              variant="accent"
              className="absolute inset-s-2 top-2 h-7 border-0 shadow-sm"
            >
              {e2p(product.discount)}٪ تخفیف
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

        <div className="flex grow flex-col px-1 pt-3 sm:px-2 sm:pt-4">
          <div className="mb-1 min-h-5 text-xs font-medium text-muted-foreground">
            {categoryName ?? ""}
          </div>
          <h2 className="line-clamp-2 min-h-12 text-sm font-semibold leading-6 text-foreground sm:text-base">
            {product.name}
          </h2>

          <div className="mt-2 flex items-center gap-2 text-xs text-muted-foreground">
            <span className="inline-flex items-center gap-1 font-medium text-foreground">
              <Star
                aria-hidden="true"
                className="size-4 fill-warning-soft text-warning-soft"
              />
              {e2p(product.rating)}
            </span>
            <span>({e2p(product.numReviews)} نظر)</span>
          </div>

          <div
            className="mt-auto flex min-h-11 flex-wrap items-baseline gap-x-2 gap-y-1 pt-2"
            dir="rtl"
          >
            {product.stock === 0 ? (
              <Badge variant="destructive">ناموجود</Badge>
            ) : (
              <>
                <span className="text-base font-bold tracking-tight text-foreground sm:text-lg">
                  {sp(pricing.finalPrice)}
                </span>
                <span className="text-sm font-medium text-muted-foreground">
                  تومان
                </span>
                {pricing.hasActiveDiscount && (
                  <span className="text-sm text-muted-foreground line-through">
                    {sp(product.price)}
                  </span>
                )}
              </>
            )}
          </div>
        </div>
      </article>
    </Link>
  );
}

export default ProductCard;
