"use client";

import { useEffect, useState } from "react";
import { History } from "lucide-react";
import SectionHeader from "./SectionHeader";
import Link from "next/link";
import Image from "next/image";
import { ImageIcon } from "lucide-react";
import { sp, e2p } from "@/utils/replaceNumbers";
import { getRecentlyViewed } from "@/utils/recentlyViewed";
import type { RecentlyViewedProduct } from "@/utils/recentlyViewed";
import { getProductPricing } from "@/utils/productPricing";
import DiscountCountdown from "@/components/modules/mainPage/DiscountCountdown";
import { Badge } from "@/components/ui/badge";

export default function RecentlyViewedSection() {
  const [products, setProducts] = useState<RecentlyViewedProduct[]>([]);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setProducts(getRecentlyViewed());
    setMounted(true);
  }, []);

  // قبل از mount شدن روی کلاینت چیزی رندر نمی‌کنیم تا از hydration mismatch جلوگیری بشه
  if (!mounted || products.length === 0) return null;

  return (
    <section>
      <SectionHeader
        icon={History}
        iconColor="bg-primary"
        title="به‌تازگی بازدید کرده‌اید"
        subtitle="محصولاتی که اخیراً مشاهده کرده‌اید"
      />

      <div className="flex gap-4 overflow-x-auto pb-2 scrollbar-none snap-x">
        {products.map((product) => {
          const pricing = getProductPricing(product);
          const hasDiscount = pricing.hasActiveDiscount;
          return (
            <Link
              key={product._id}
              href={`/product/${product._id}`}
              className="group w-40 shrink-0 snap-start rounded-lg outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background sm:w-48"
            >
              <article className="flex h-full flex-col overflow-hidden rounded-lg border border-border bg-card text-card-foreground shadow-[0_4px_12px_rgba(15,23,42,0.12)] transition duration-300 hover:-translate-y-0.5 hover:shadow-[0_8px_24px_rgba(15,23,42,0.16)] motion-reduce:transform-none motion-reduce:transition-none dark:shadow-none">
                <div className="relative aspect-square w-full overflow-hidden bg-muted">
                  {product.images?.length > 0 ? (
                    <Image
                      src={product.images[0].url}
                      alt={product.name}
                      fill
                      sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
                      className="object-cover transition-transform duration-300 group-hover:scale-[1.03] motion-reduce:transition-none"
                    />
                  ) : (
                    <div className="flex h-full items-center justify-center text-muted-foreground">
                      <ImageIcon aria-hidden="true" className="size-10" />
                    </div>
                  )}
                  {hasDiscount && (
                    <Badge
                      variant="accent"
                      className="absolute inset-s-2 top-2 h-7 border-0 shadow-sm"
                    >
                      {e2p(product.discount)}٪
                    </Badge>
                  )}
                  {hasDiscount && product.discountEndsAt && (
                    <DiscountCountdown
                      endsAt={product.discountEndsAt}
                      variant="card"
                      className="absolute inset-x-2 bottom-2 max-w-none justify-between rounded-lg px-2 py-2 shadow-none"
                    />
                  )}
                </div>
                <div className="flex grow flex-col px-3 py-3">
                  <h3 className="mb-2 line-clamp-2 min-h-10 text-xs font-bold leading-5 text-foreground">
                    {product.name}
                  </h3>
                  {product.stock === 0 ? (
                    <Badge variant="destructive" className="self-start">
                      ناموجود
                    </Badge>
                  ) : (
                    <span className="mt-auto text-sm font-bold text-foreground">
                      {sp(pricing.finalPrice)}
                      <span className="mr-1 text-[10px] font-normal text-muted-foreground">
                        تومان
                      </span>
                    </span>
                  )}
                </div>
              </article>
            </Link>
          );
        })}
      </div>
    </section>
  );
}
