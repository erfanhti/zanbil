"use client";

import Link from "next/link";
import toast from "react-hot-toast";
import { use, useTransition, useEffect, useState } from "react";
import { ImageIcon, Minus, Plus, ShoppingCartIcon, Trash2 } from "lucide-react";
import { CartContext } from "@/context/CartContext";
import { sp } from "@/utils/replaceNumbers";
import {
  addToCart,
  decreaseCartItem,
  deleteCartItem,
} from "@/actions/cartActions";
import Image from "next/image";
import type { IProduct } from "@/models/Product";
import type { ICart } from "@/models/Cart";
import { getProductPricing } from "@/utils/productPricing";
import DiscountCountdown from "@/components/modules/mainPage/DiscountCountdown";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";

type PopulatedCartItem = Omit<ICart["items"][number], "productId"> & {
  _id: string;
  productId: Omit<IProduct, "discountEndsAt"> & {
    discountEndsAt?: Date | string | null;
  };
};

interface CartPageProps {
  cartData: {
    _id: string;
    userId: string;
    items: PopulatedCartItem[];
  } | null;
}

export default function CartPage({ cartData }: CartPageProps) {
  const items = cartData?.items ?? [];
  const [now, setNow] = useState(Date.now());

  useEffect(() => {
    const endTimes = items
      .map((item) => item.productId.discountEndsAt)
      .filter((value): value is Date | string => Boolean(value))
      .map((value) => new Date(value).getTime());
    if (endTimes.length === 0) return;
    const nextEnd = Math.min(...endTimes.filter((end) => end > Date.now()));
    if (!Number.isFinite(nextEnd)) return;
    const timer = window.setTimeout(
      () => setNow(Date.now()),
      Math.max(0, nextEnd - Date.now() + 50),
    );
    return () => window.clearTimeout(timer);
  }, [cartData?._id, now]);

  const [isPending, startTransition] = useTransition();

  const { addOptimisticCount, decreaseOptimisticCount, setCartCount } =
    use(CartContext);

  const increaseQuantity = (id: string) => {
    addOptimisticCount();

    startTransition(async () => {
      try {
        const result = await addToCart(id);

        if (!result.success) {
          setCartCount((prev) => prev - 1);
          toast.error("خطا در افزودن");
        }
      } catch {
        setCartCount((prev) => prev - 1);
        toast.error("خطا در افزودن محصول به سبد خرید");
      }
    });
  };

  const decreaseQuantity = (id: string) => {
    decreaseOptimisticCount();

    startTransition(async () => {
      try {
        const result = await decreaseCartItem(id);

        if (!result.success) {
          setCartCount((prev) => prev + 1);
          toast.error("خطا در کم کردن تعداد");
        }
      } catch {
        setCartCount((prev) => prev + 1);
        toast.error("خطا در کم کردن تعداد محصول");
      }
    });
  };

  const removeItem = (id: string) => {
    startTransition(async () => {
      try {
        const result = await deleteCartItem(id);

        if (!result.success) {
          toast.error(result.message);
        } else {
          toast.success(result.message);
        }
      } catch {
        toast.error("خطا در حذف محصول");
      }
    });
  };

  const totalPrice = items.reduce(
    (total, item) =>
      total + getProductPricing(item.productId, now).finalPrice * item.quantity,
    0,
  );

  const totalDiscount = items.reduce(
    (total, item) => total + getProductPricing(item.productId, now).savedAmount * item.quantity,
    0,
  );

  const totalItemsCount = items.reduce((acc, item) => acc + item.quantity, 0);

  if (items.length === 0) {
    return (
      <div className="flex min-h-[60vh] flex-col items-center justify-center gap-4 text-center">
        <div className="rounded-full bg-muted p-6 text-muted-foreground">
          <ShoppingCartIcon aria-hidden="true" size={64} />
        </div>

        <h2 className="text-2xl font-bold text-foreground">
          سبد خرید شما خالی است!
        </h2>

        <Button asChild variant="default" className="mt-4">
          <Link href="/">بازگشت به فروشگاه</Link>
        </Button>
      </div>
    );
  }

  return (
    <div className="container max-w-10xl px-4 py-4 mx-auto" dir="rtl">
      <h1 className="mb-8 text-3xl font-bold text-foreground">
        سبد خرید شما
      </h1>

      <div className="flex flex-col gap-8 xl:flex-row">
        <div className="flex-col flex-1 space-y-4">
          {items.map((item) => (
            <Card
              key={item._id}
              className="relative flex-col items-center justify-between gap-4 rounded-lg border-border p-4 transition-colors hover:border-primary/30 sm:p-6 motion-reduce:transition-none md:flex-row"
            >
              <div className="flex w-full min-w-0 items-start gap-2 md:flex-1 md:pl-12">
                <Link
                  href={`/product/${item.productId._id}`}
                  className="flex min-w-0 flex-1 items-center gap-4 rounded-md text-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
                >
                  {item.productId.images.length > 0 ? (
                    <div className="relative aspect-video h-24 w-36 shrink-0 overflow-hidden rounded-md bg-muted">
                      <Image
                        src={item.productId.images[0].url}
                        alt={item.productId.name}
                        fill
                        className="object-cover"
                      />
                    </div>
                  ) : (
                    <ImageIcon aria-hidden="true" size={64} strokeWidth={1.5} className="shrink-0 text-muted-foreground" />
                  )}

                  <div className="flex min-w-0 flex-col gap-2">
                    <h3 className="break-words text-lg font-semibold text-foreground sm:text-xl">
                      {item.productId.name}
                    </h3>

                    <p className="text-sm text-muted-foreground">
                      قیمت : {sp(getProductPricing(item.productId, now).finalPrice)} تومان
                    </p>

                    {item.productId.discountEndsAt &&
                      getProductPricing(item.productId, now).hasActiveDiscount && (
                        <DiscountCountdown endsAt={item.productId.discountEndsAt} variant="card" />
                      )}

                    <div className="flex items-center gap-4">
                      {getProductPricing(item.productId, now).hasActiveDiscount && (
                        <Badge variant="accent" className="h-6 rounded-full px-2 text-sm">
                          % {sp(item.productId.discount)}
                        </Badge>
                      )}

                      {getProductPricing(item.productId, now).hasActiveDiscount && (
                        <p className="text-sm text-muted-foreground line-through">
                          {sp(item.productId.price)}
                        </p>
                      )}
                    </div>
                  </div>
                </Link>

                <Button
                  variant="ghost"
                  size="icon"
                  onClick={() => removeItem(item.productId._id)}
                  disabled={isPending}
                  aria-label={`حذف ${item.productId.name} از سبد خرید`}
                  className="size-10 shrink-0 rounded-lg text-destructive hover:bg-destructive/10 hover:text-destructive md:absolute md:left-3 md:top-3"
                >
                  <Trash2 aria-hidden="true" size={18} />
                </Button>
              </div>

              <div className="flex items-center justify-between w-full mt-4 md:mt-0 md:w-auto md:gap-10">
                <div className="flex items-center rounded-lg border border-border bg-muted/50">
                  <Button
                    variant="ghost"
                    size="icon"
                    onClick={() => increaseQuantity(item.productId._id)}
                    disabled={
                      isPending || item.quantity >= item.productId.stock
                    }
                    aria-label={`افزایش تعداد ${item.productId.name}`}
                    className="size-11 rounded-r-lg text-foreground hover:bg-accent hover:text-accent-foreground"
                  >
                    <Plus aria-hidden="true" size={18} />
                  </Button>

                  <span className="w-10 text-center font-bold text-foreground">
                    {sp(item.quantity)}
                  </span>

                  <Button
                    variant="ghost"
                    size="icon"
                    onClick={() => decreaseQuantity(item.productId._id)}
                    disabled={isPending}
                    aria-label={item.quantity === 1 ? `حذف ${item.productId.name} از سبد خرید` : `کاهش تعداد ${item.productId.name}`}
                    className={`size-11 rounded-l-lg transition-colors disabled:opacity-50 ${
                      item.quantity === 1
                        ? "text-destructive hover:bg-destructive/10 hover:text-destructive"
                        : "text-foreground hover:bg-accent hover:text-accent-foreground"
                    }`}
                  >
                    {item.quantity === 1 ? (
                      <Trash2 aria-hidden="true" size={18} />
                    ) : (
                      <Minus aria-hidden="true" size={18} />
                    )}
                  </Button>
                </div>

                <div className="flex min-w-0 items-center gap-3 sm:gap-4">
                  <div className="text-right min-w-40">
                    <span className="block text-sm text-muted-foreground">
                      مجموع :
                    </span>

                    <span className="font-bold text-primary">
                      {sp(
                        getProductPricing(item.productId, now).finalPrice *
                          item.quantity,
                      )}
                      تومان
                    </span>
                  </div>

                </div>
              </div>
            </Card>
          ))}
        </div>

        <div className="w-full lg:w-87.5">
          <Card className="sticky top-38 gap-0 rounded-lg border-border p-4 sm:p-6">
            <h3 className="mb-6 text-xl font-bold text-foreground">
              خلاصه سفارش
            </h3>

            <div className="mb-4 flex justify-between border-b border-border pb-4">
              <span className="text-muted-foreground">تعداد کالاها:</span>

              <span className="font-medium text-foreground">
                {sp(totalItemsCount)} عدد
              </span>
            </div>

            <div className="mb-4 flex justify-between border-b border-border pb-4">
              <span className="text-muted-foreground">مجموع تخفیف ها :</span>

              <span className="font-medium text-foreground">
                {sp(totalDiscount)} تومان
              </span>
            </div>

            <div className="mb-8 flex justify-between">
              <span className="text-sm font-bold text-muted-foreground">
                مبلغ قابل پرداخت:
              </span>

              <span className="text-lg font-bold text-success">
                {sp(totalPrice)} تومان
              </span>
            </div>

            <Button asChild variant="default" size="lg" className="h-auto w-full rounded-lg py-4 text-lg font-bold shadow-sm">
              <Link href="/checkout">تایید و ادامه پرداخت</Link>
            </Button>
          </Card>
        </div>
      </div>
    </div>
  );
}
