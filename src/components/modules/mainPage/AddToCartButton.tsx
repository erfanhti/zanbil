"use client";

import toast from "react-hot-toast";
import React, { use, useTransition } from "react";
import { addToCart } from "@/actions/cartActions";
import { CartContext } from "@/context/CartContext";
import { Loader2, ShoppingCart } from "lucide-react";
import { useRouter } from "next/navigation";
import { useSession } from "next-auth/react";
import { Button } from "@/components/ui/button";

interface AddToCartButtonProps {
  productId: string;
  stock: number;
  setIsInCart: React.Dispatch<React.SetStateAction<boolean>>;
}

function AddToCartButton({
  productId,
  stock,
  setIsInCart,
}: AddToCartButtonProps) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const { addOptimisticCount, setCartCount } = use(CartContext);
  const { data: session, status } = useSession();

  const addHandler = async () => {
    if (status === "unauthenticated" || !session) {
      toast.error("لطفا ابتدا وارد شوید");
      setTimeout(() => router.push("/signin", { scroll: false }), 1000);
      return;
    }

    addOptimisticCount();

    startTransition(async () => {
      try {
        const result = await addToCart(productId);

        if (result.success === true) {
          setIsInCart(true);
          toast.success(result.message);
        } else {
          setCartCount((prev) => prev - 1);
          toast.error(result.message || "خطا در افزودن");
        }
      } catch (error) {
        setCartCount((prev) => prev - 1);
        toast.error("خطا در افزودن محصول به سبد خرید");
      }
    });
  };

  return (
    <>
      {stock === 0 ? (
        <Button variant="secondary" className="h-auto w-full gap-2 overflow-hidden rounded-lg bg-muted p-4 font-bold text-muted-foreground hover:bg-muted hover:text-muted-foreground">
          محصول ناموجود است
        </Button>
      ) : (
        <Button
          onClick={addHandler}
          disabled={isPending}
          className={`h-auto w-full gap-2 rounded-lg p-4 font-bold transition-colors duration-200 motion-reduce:transition-none ${
            isPending
              ? "cursor-not-allowed bg-muted text-muted-foreground hover:bg-muted hover:text-muted-foreground"
              : "bg-primary text-primary-foreground hover:bg-brand-secondary hover:text-primary-foreground"
          }`}
        >
          {isPending ? (
            <Loader2 size={20} className="animate-spin motion-reduce:animate-none" />
          ) : (
            <ShoppingCart size={20} aria-hidden="true" />
          )}
          <span>{isPending ? "در حال پردازش..." : "افزودن به سبد خرید"}</span>
        </Button>
      )}
    </>
  );
}

export default AddToCartButton;
