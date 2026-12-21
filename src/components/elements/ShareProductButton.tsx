"use client";

import { Share2 } from "lucide-react";
import toast from "react-hot-toast";
import { Button } from "@/components/ui/button";

function ShareProductButton() {
  const handleShare = () => {
    navigator.clipboard.writeText(window.location.href);
    toast.success("لینک کپی شد");
  };
  return (
    <Button
      variant="outline"
      size="icon"
      onClick={handleShare}
      aria-label="اشتراک‌گذاری محصول"
      className="size-11 rounded-lg border-border text-muted-foreground shadow-sm hover:bg-accent hover:text-accent-foreground dark:hover:bg-muted dark:hover:text-foreground"
    >
      <Share2 aria-hidden="true" className="size-5 transition-transform active:scale-75" />
    </Button>
  );
}

export default ShareProductButton;
