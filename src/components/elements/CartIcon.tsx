"use client";
import { use } from "react";
import { CartContext } from "@/context/CartContext";
import { sp } from "@/utils/replaceNumbers";
import { ShoppingCart } from "lucide-react";
import Link from "next/link";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";

function CartIcon() {
  const { cartCount } = use(CartContext);
  return (
    <>
      <Button
        asChild
        variant="outline"
        size="icon"
        aria-label={
          cartCount > 0 ? `سبد خرید، ${sp(cartCount)} کالا` : "سبد خرید"
        }
        className="relative size-11 rounded-lg border-border text-foreground shadow-sm hover:bg-muted hover:text-foreground"
      >
        <Link href="/cart">
          <ShoppingCart aria-hidden="true" className="size-5" strokeWidth={1.5} />

          {cartCount > 0 && (
            <Badge
              variant="accent"
              className="absolute -top-1.5 -right-1.5 h-6 min-w-6 rounded-full px-1.5 text-xs shadow-sm"
            >
              {sp(cartCount)}
            </Badge>
          )}
        </Link>
      </Button>
    </>
  );
}

export default CartIcon;
