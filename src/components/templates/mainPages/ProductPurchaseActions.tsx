"use client";

import { useState, useTransition } from "react";
import { Loader2, Eye, Trash2 } from "lucide-react";
import Link from "next/link";
import AddToCartButton from "@/components/modules/mainPage/AddToCartButton";
import { deleteCartItem } from "@/actions/cartActions";
import { e2p } from "@/utils/replaceNumbers";
import type { IProduct } from "@/models/Product";
import toast from "react-hot-toast";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";

interface HomeProduct extends Omit<IProduct, "category"> {
  category: {
    _id: string;
    name: string;
  };
}

interface ProductPurchaseActionsProps {
  product: HomeProduct;
  initialInCart: boolean;
}

export default function ProductPurchaseActions({
  product,
  initialInCart,
}: ProductPurchaseActionsProps) {
  const [isInCart, setIsInCart] = useState(initialInCart);
  const [isCartPending, startCartTransition] = useTransition();

  const outOfStock = product.stock === 0;

  const handleRemoveFromCart = () => {
    startCartTransition(async () => {
      const res = await deleteCartItem(product._id);
      if (res.success === true && res.message) {
        setIsInCart(false);
        toast.success(res.message);
      } else if (res.success === false && res.message) toast.error(res.message);
    });
  };

  return (
    <div className="flex flex-col gap-4">
      {/* Availability */}
      <div className="flex items-center gap-2">
        {outOfStock ? (
          <Badge variant="destructive" className="h-auto gap-1.5 rounded-full px-3 py-1.5 text-sm font-medium">
            <span aria-hidden="true" className="size-2 rounded-full bg-destructive-foreground" />
            ناموجود
          </Badge>
        ) : product.stock < 5 ? (
          <Badge variant="warning" className="h-auto gap-1.5 rounded-full px-3 py-1.5 text-sm font-medium">
            <span aria-hidden="true" className="size-2 animate-pulse rounded-full bg-warning-foreground motion-reduce:animate-none" />
            تنها {e2p(product.stock)} عدد باقی مانده
          </Badge>
        ) : (
          <Badge variant="success" className="h-auto gap-1.5 rounded-full px-3 py-1.5 text-sm font-medium">
            <span aria-hidden="true" className="size-2 rounded-full bg-success-foreground" />
            موجود در انبار
          </Badge>
        )}
      </div>

      {/* CTA buttons */}

      {!isInCart ? (
        <AddToCartButton
          productId={product._id}
          stock={product?.stock}
          setIsInCart={setIsInCart}
        />
      ) : (
        <div className="grid grid-cols-3 gap-4 animate-in fade-in zoom-in duration-300 motion-reduce:animate-none">
          {/* دکمه مشاهده سبد خرید */}
          <div className="col-span-2 order-2">
            <Button asChild className="h-auto w-full gap-2 rounded-lg p-4 font-medium shadow-sm">
              <Link href="/cart">
                <Eye size={20} aria-hidden="true" />
                مشاهده سبد خرید
              </Link>
            </Button>
          </div>

          {/* دکمه حذف از سبد خرید */}
          <div className="col-span-1 order-1">
            <Button
              variant="destructive"
              onClick={handleRemoveFromCart}
              disabled={isCartPending}
              className="h-auto w-full gap-2 rounded-lg p-4 font-medium shadow-sm"
            >
              {isCartPending ? (
                <Loader2 size={20} className="animate-spin motion-reduce:animate-none" />
              ) : (
                <Trash2 size={20} aria-hidden="true" />
              )}
              حذف
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}
