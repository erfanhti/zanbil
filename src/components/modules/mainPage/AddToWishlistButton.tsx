"use client";

import { useState, useTransition } from "react";
import { Heart } from "lucide-react";
import { toggleWishlist } from "@/actions/wishlistActions";
import toast from "react-hot-toast";
import { Button } from "@/components/ui/button";

interface AddToWishlistButtonProps {
  productId: string;
  userId?: string;
  initialIsFavorite: boolean;
}

export default function AddToWishlistButton({
  productId,
  userId,
  initialIsFavorite,
}: AddToWishlistButtonProps) {
  const [isFavorite, setIsFavorite] = useState(initialIsFavorite);
  const [isPending, startTransition] = useTransition();

  const handleToggle = () => {
    if (!userId) {
      toast.error("لطفا ابتدا وارد شوید");
      return;
    }

    const previousValue = isFavorite;

    // تغییر فوری ظاهر دکمه
    setIsFavorite(!previousValue);

    startTransition(async () => {
      try {
        const result = await toggleWishlist(productId, userId);

        // اگر عملیات موفق بود
        if (result.success) {
          setIsFavorite(result.isFavorite ?? false);
          toast.success(result.message);
          return;
        }

        // اگر عملیات ناموفق بود، برگردان به حالت قبل
        setIsFavorite(previousValue);
        toast.error(result.message);
      } catch {
        setIsFavorite(previousValue);
        toast.error("خطا در تغییر وضعیت علاقه مندی");
      }
    });
  };

  return (
    <Button
      variant="outline"
      size="icon"
      onClick={handleToggle}
      disabled={isPending}
      aria-label={isFavorite ? "حذف از علاقه‌مندی‌ها" : "افزودن به علاقه‌مندی‌ها"}
      aria-pressed={isFavorite}
      className="group size-11 rounded-lg border-border text-muted-foreground shadow-sm hover:bg-accent hover:text-accent-foreground dark:hover:bg-muted dark:hover:text-foreground"
    >
      <Heart
        aria-hidden="true"
        className={`size-5 transition-transform active:scale-75 ${isFavorite ? "fill-destructive text-destructive" : "fill-none text-muted-foreground group-hover:text-accent-foreground dark:group-hover:text-foreground"}`}
      />
    </Button>
  );
}
