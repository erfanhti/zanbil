"use client";

import { useEffect, useState } from "react";
import { toggleWishlist } from "@/actions/wishlistActions";
import Pagination from "@/components/modules/Pagination";
import { Heart, ImageIcon, Trash2, ArrowRight } from "lucide-react";
import { sp } from "@/utils/replaceNumbers";
import Link from "next/link";
import toast from "react-hot-toast";
import Image from "next/image";
import type { IProduct } from "@/models/Product";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";

interface FavoriteProduct extends Omit<IProduct, "category" | "_id"> {
  _id: string;
  category: {
    _id: string;
    name: string;
  } | null;
}

interface FavoritesListPageProps {
  products: FavoriteProduct[];
  userId: string;
  currentPage: number;
  totalPages: number;
  totalProducts: number;
}

export default function FavoritesListPage({
  products: initialProducts,
  userId,
  currentPage,
  totalPages,
  totalProducts,
}: FavoritesListPageProps) {
  const [products, setProducts] = useState(initialProducts);
  const [visibleTotalProducts, setVisibleTotalProducts] =
    useState(totalProducts);

  useEffect(() => {
    setProducts(initialProducts);
    setVisibleTotalProducts(totalProducts);
  }, [initialProducts, totalProducts]);

  const handleRemoveFavorite = async (productId: string) => {
    // تغییر آنی وضعیت ظاهر (Optimistic UI Approach)
    const previousProducts = [...products];
    setProducts((prev) => prev.filter((p) => p._id !== productId));
    const result = await toggleWishlist(productId, userId);

    if (result.success && !result.isFavorite) {
      setVisibleTotalProducts((count) => Math.max(0, count - 1));
      toast.success(result.message);
    } else {
      setProducts(previousProducts);
      toast.error(result.message);
    }
  };

  return (
    <div className="container mx-auto max-w-full px-4 py-8">
      {/* هدر صفحه */}
      <div className="flex items-center gap-3 pb-5 mb-8">
        <Heart className="size-7 fill-destructive text-destructive" />
        <h1 className="text-2xl font-bold text-foreground">
          لیست علاقه‌مندی‌های من
        </h1>
        <Badge variant="secondary" className="px-3 py-1.5 text-sm font-medium">
          {sp(visibleTotalProducts)} محصول
        </Badge>
      </div>

      {/* حالت خالی بودن لیست */}
      {visibleTotalProducts === 0 ? (
        <Card className="mx-auto max-w-xl items-center gap-0 border-border p-8 py-20 text-center shadow-sm">
          <div className="mb-4 rounded-full bg-destructive/10 p-4 text-destructive">
            <Heart className="size-12" />
          </div>
          <h2 className="mb-2 text-xl font-bold text-foreground">
            لیست علاقه‌مندی‌های شما خالی است!
          </h2>
          <p className="mb-6 max-w-sm text-sm leading-relaxed text-muted-foreground">
            شما هنوز هیچ محصولی را به لیست علاقه‌مندی‌های خود اضافه نکرده‌اید.
            محصولات مورد علاقه خود را لایک کنید تا اینجا نمایش داده شوند.
          </p>
          <Button asChild className="min-h-11 gap-2 px-6 text-sm font-medium">
            <Link href="/filter">
              <span>مشاهده فروشگاه</span>
              <ArrowRight className="size-4 rotate-180" />
            </Link>
          </Button>
        </Card>
      ) : products.length === 0 ? (
        <div className="py-16 text-center text-muted-foreground">
          فهرست این صفحه خالی است؛ به صفحه‌ی قبلی برگردید.
        </div>
      ) : (
        /* گرید ریسپانسیو محصولات */
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {products.map((product) => (
            <Card
              key={product._id}
              className="group relative flex h-full flex-col gap-0 overflow-hidden rounded-xl border-border bg-card p-0 text-card-foreground shadow-sm transition-shadow hover:shadow-md"
            >
              {/* دکمه حذف سریع در بالای کارت */}
              <Button
                type="button"
                onClick={() => handleRemoveFavorite(product._id)}
                variant="destructive"
                size="icon-sm"
                className="absolute left-3 top-3 z-10 size-8 border-destructive/40 bg-background/95 text-destructive shadow-md backdrop-blur-sm hover:bg-destructive hover:text-destructive-foreground"
                title="حذف از علاقه‌مندی‌ها"
                aria-label="حذف از علاقه‌مندی‌ها"
              >
                <Trash2 className="size-4" />
              </Button>

              {/* تصویر محصول */}
              <Link href={`/product/${product._id}`} className="block">
                <div className="relative flex aspect-4/3 items-center justify-center bg-muted/50 p-6">
                  {product.images.length > 0 ? (
                    <Image
                      src={product.images[0].url}
                      alt={product.name}
                      fill
                      sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
                      className="object-cover group-hover:scale-105 transition-transform duration-400"
                    />
                  ) : (
                    <ImageIcon className="size-14 text-muted-foreground transition-transform group-hover:scale-105" />
                  )}
                </div>
              </Link>

              {/* محتوای متنی کارت */}
              <div className="flex grow flex-col justify-between border-t border-border p-5">
                <div className="space-y-2">
                  {/* دسته‌بندی */}
                  <span className="text-xs font-medium text-primary">
                    {product.category?.name || "دسته‌بندی نشده"}
                  </span>
                  {/* عنوان محصول */}
                  <h3 className="line-clamp-2 text-base font-bold leading-snug text-foreground">
                    {product.name}
                  </h3>
                </div>

                {/* بخش دکمه هدایت و جزییات زیرین */}
                <div className="mt-4 flex items-center justify-between gap-2 border-t border-border pt-4">
                  <div className="flex flex-col">
                    <span className="text-xs text-muted-foreground">برند</span>
                    <span className="text-sm font-semibold text-foreground">
                      {product.brand || "متفرقه"}
                    </span>
                  </div>

                  <Button asChild size="sm" className="min-h-9 px-3.5 text-xs font-medium">
                    <Link href={`/product/${product._id}`}>مشاهده محصول</Link>
                  </Button>
                </div>
              </div>
            </Card>
          ))}
        </div>
      )}
      {totalPages > 1 && (
        <Pagination currentPage={currentPage} totalPages={totalPages} />
      )}
    </div>
  );
}
