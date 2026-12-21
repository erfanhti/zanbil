"use client";

import {
  ImageIcon,
  Star,
  TrendingUp,
  Tag,
  CheckCircle2,
  XCircle,
} from "lucide-react";
import Link from "next/link";
import Image from "next/image";

import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { sp, e2p } from "@/utils/replaceNumbers";
import type { IProduct } from "@/models/Product";
import { getProductPricing } from "@/utils/productPricing";
import { useDiscountClock } from "@/hooks/useDiscountClock";

interface ProductListItemProps {
  product: IProduct;
}

function ProductListItem({ product }: ProductListItemProps) {
  const oneWeekAgo = new Date();
  oneWeekAgo.setDate(oneWeekAgo.getDate() - 7);

  const isNew = new Date(product.createdAt) >= oneWeekAgo;
  const now = useDiscountClock(product.discountEndsAt);
  const pricing = getProductPricing(product, now);
  const hasDiscount = pricing.hasActiveDiscount;
  const isOutOfStock = product.stock === 0;

  return (
    <Link
      href={`/product/${product._id}`}
      className="block rounded-lg outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
    >
      <Card className="group/card gap-0 p-0 transition-shadow duration-300 hover:shadow-[0_8px_24px_rgba(15,23,42,0.16)] motion-reduce:transition-none dark:hover:shadow-none sm:flex-row">
        <div className="relative aspect-square w-full shrink-0 overflow-hidden bg-muted sm:w-52">
          {product.images?.length > 0 ? (
            <Image
              src={product.images[0].url}
              alt={product.name}
              fill
              sizes="(max-width: 640px) 100vw, 208px"
              className="object-cover transition-transform duration-300 group-hover/card:scale-[1.03] motion-reduce:transition-none"
            />
          ) : (
            <div className="flex h-full items-center justify-center text-muted-foreground">
              <ImageIcon aria-hidden="true" className="size-10" />
            </div>
          )}

          <div className="absolute inset-x-3 top-3 flex items-center justify-between gap-2">
            {hasDiscount ? (
              <Badge variant="accent" className="h-7 border-0">
                {e2p(product.discount)}٪ تخفیف
              </Badge>
            ) : (
              <span />
            )}
            {isNew && (
              <Badge variant="info" className="h-7">
                <TrendingUp aria-hidden="true" />
                جدید
              </Badge>
            )}
          </div>
        </div>

        <div className="flex min-w-0 grow flex-col gap-3 p-4 sm:p-5">
          <div className="flex flex-col gap-2">
            <h2 className="line-clamp-2 text-base font-semibold leading-6 text-foreground sm:text-lg">
              {product.name}
            </h2>

            <div className="flex flex-wrap items-center gap-x-3 gap-y-2 text-sm">
              <Badge variant="muted" className="gap-1">
                <Star
                  aria-hidden="true"
                  className="size-4 fill-warning-soft text-warning-soft"
                />
                {e2p(product.rating)}
              </Badge>
              <span className="text-xs text-muted-foreground">
                (از مجموع {e2p(product.numReviews)} رأی)
              </span>

              {product.brand && (
                <span className="inline-flex items-center gap-1 text-xs text-muted-foreground">
                  <Tag aria-hidden="true" className="size-3.5" />
                  {product.brand}
                </span>
              )}
            </div>
          </div>

          {product.description && (
            <p className="hidden line-clamp-2 text-sm leading-6 text-muted-foreground sm:block">
              {product.description}
            </p>
          )}

          <div className="mt-auto flex flex-wrap items-center justify-between gap-3 border-t border-border pt-3">
            <div>
              {isOutOfStock ? (
                <Badge variant="destructive">
                  <XCircle aria-hidden="true" />
                  ناموجود
                </Badge>
              ) : product.stock < 5 ? (
                <Badge variant="warning">
                  <CheckCircle2 aria-hidden="true" />
                  تنها {e2p(product.stock)} عدد مانده
                </Badge>
              ) : (
                <Badge variant="success">
                  <CheckCircle2 aria-hidden="true" />
                  موجود در انبار
                </Badge>
              )}
            </div>

            <div className="flex flex-col items-end gap-0.5">
              {hasDiscount && (
                <span className="text-xs text-muted-foreground line-through">
                  {sp(product.price)}
                </span>
              )}
              <div className="flex items-baseline gap-1">
                <span className="text-lg font-bold text-foreground">
                  {sp(pricing.finalPrice)}
                </span>
                <span className="text-xs font-medium text-muted-foreground">
                  تومان
                </span>
              </div>
            </div>
          </div>
        </div>
      </Card>
    </Link>
  );
}

export default ProductListItem;
