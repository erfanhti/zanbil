"use client";

import Image from "next/image";
import React, { useState } from "react";
import { ChevronRight, ChevronLeft, ZoomIn, ImageIcon } from "lucide-react";
import { e2p } from "@/utils/replaceNumbers";
import DiscountCountdown from "@/components/modules/mainPage/DiscountCountdown";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";

interface IImages {
  url: string;
  id: string;
}

interface ProductImageGalleryProps {
  images: IImages[];
  productName: string;
  discount: number;
  discountEndsAt?: string | Date | null;
}

export default function ProductImageGallery({
  images,
  productName,
  discount,
  discountEndsAt,
}: ProductImageGalleryProps) {
  const validImages = images?.filter((img) => img?.url) || [];
  const [activeIndex, setActiveIndex] = useState<number>(0);
  const [isZoomed, setIsZoomed] = useState<boolean>(false);
  const [mousePos, setMousePos] = useState<{
    x: number;
    y: number;
  }>({ x: 50, y: 50 });

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>): void => {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width) * 100;
    const y = ((e.clientY - rect.top) / rect.height) * 100;
    setMousePos({ x, y });
  };

  const prev = (): void =>
    setActiveIndex((i) => (i === 0 ? validImages.length - 1 : i - 1));
  const next = (): void =>
    setActiveIndex((i) => (i === validImages.length - 1 ? 0 : i + 1));

  const hasImages = validImages.length > 0;

  return (
    <div className="flex flex-col gap-3">
      {/* Main Image */}
      <div
        className="group relative aspect-4/3 w-full cursor-zoom-in select-none overflow-hidden rounded-lg border border-border bg-card sm:rounded-xl"
        onMouseEnter={() => hasImages && setIsZoomed(true)}
        onMouseLeave={() => setIsZoomed(false)}
        onMouseMove={handleMouseMove}
      >
        {hasImages ? (
          <>
            <Image
              src={validImages[activeIndex]?.url}
              alt={`${productName} - تصویر ${activeIndex + 1}`}
              fill
              sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
              className="object-cover transition-transform duration-300 motion-reduce:transition-none"
              style={
                isZoomed
                  ? {
                      transform: "scale(1.2)",
                      transformOrigin: `${mousePos.x}% ${mousePos.y}%`,
                    }
                  : {}
              }
            />
            {/* Zoom indicator */}
            {!isZoomed && (
              <div className="absolute bottom-3 left-3 flex items-center gap-1 rounded-lg border border-border bg-popover/95 px-2 py-1 text-xs text-popover-foreground opacity-0 shadow-sm transition-opacity group-hover:opacity-100 group-focus-within:opacity-100 motion-reduce:transition-none">
                <ZoomIn aria-hidden="true" size={12} />
                بزرگ‌نمایی
              </div>
            )}
          </>
        ) : (
          <div className="flex h-full w-full items-center justify-center text-muted-foreground">
            <ImageIcon
              size={100}
              aria-hidden="true"
            />
          </div>
        )}

        {/* Discount Badge */}
        {discount > 0 && (
          <Badge variant="accent" className="absolute inset-s-3 top-3 h-7 rounded-full px-3 text-sm font-bold shadow-sm">
            {e2p(discount)}٪ تخفیف
          </Badge>
        )}
        {discount > 0 && discountEndsAt && (
          <DiscountCountdown endsAt={discountEndsAt} variant="card" className="absolute top-3 left-3" />
        )}

        {/* Nav arrows */}
        {validImages.length > 1 && (
          <>
            <Button
              variant="default"
              size="icon"
              onClick={prev}
              aria-label="تصویر قبلی"
              className="absolute right-2 top-1/2 z-10 size-11 -translate-y-1/2 rounded-full border-transparent bg-white/80 text-gray-700 opacity-100 shadow-md transition-colors hover:bg-white focus-visible:ring-ring dark:bg-gray-800/80 dark:text-gray-300 dark:hover:bg-gray-700 sm:opacity-0 sm:group-hover:opacity-100 sm:group-focus-within:opacity-100 motion-reduce:transition-none"
            >
              <ChevronRight aria-hidden="true" size={18} />
            </Button>
            <Button
              variant="default"
              size="icon"
              onClick={next}
              aria-label="تصویر بعدی"
              className="absolute left-2 top-1/2 z-10 size-11 -translate-y-1/2 rounded-full border-transparent bg-white/80 text-gray-700 opacity-100 shadow-md transition-colors hover:bg-white focus-visible:ring-ring dark:bg-gray-800/80 dark:text-gray-300 dark:hover:bg-gray-700 sm:opacity-0 sm:group-hover:opacity-100 sm:group-focus-within:opacity-100 motion-reduce:transition-none"
            >
              <ChevronLeft aria-hidden="true" size={18} />
            </Button>
          </>
        )}

        {/* Counter */}
        {validImages.length > 1 && (
          <div className="absolute bottom-3 right-3 rounded-lg border border-border bg-popover/95 px-2 py-1 text-xs text-popover-foreground shadow-sm">
            {activeIndex + 1}/{validImages.length}
          </div>
        )}
      </div>

      {/* Thumbnails */}
      {validImages?.length > 1 && (
        <div className="flex gap-2 overflow-x-auto pb-2 scrollbar-none" role="group" aria-label="تصاویر محصول">
          {validImages?.map((img, index) => (
            <button
              key={index}
              onClick={() => setActiveIndex(index)}
              aria-label={`انتخاب تصویر ${e2p(index + 1)}`}
              aria-pressed={index === activeIndex}
              className={`relative size-16 shrink-0 overflow-hidden rounded-lg border-2 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background motion-reduce:transition-none ${
                index === activeIndex
                  ? "border-primary shadow-md"
                  : "border-border hover:border-primary/60"
              }`}
            >
              {img.url ? (
                <Image
                  src={img.url}
                  alt={`thumbnail ${index + 1}`}
                  fill
                  sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
                  className="h-full w-full object-cover"
                />
              ) : (
                <ImageIcon
                  size={45}
                  aria-hidden="true"
                  className="text-muted-foreground"
                />
              )}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
