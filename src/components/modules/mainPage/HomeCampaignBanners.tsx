"use client";

import Image from "next/image";
import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { Button } from "@/components/ui/button";

interface Campaign {
  src: string;
  alt: string;
  href: string;
}

interface HomeCampaignBannersProps {
  mobileCategoryId: string;
  furnitureCategoryId: string;
}

export default function HomeCampaignBanners({
  mobileCategoryId,
  furnitureCategoryId,
}: HomeCampaignBannersProps) {
  const campaigns: Campaign[] = [
    {
      src: "/images/SlideMain@1x.png",
      alt: "پیشنهادهای ویژه و محصولات تخفیف‌دار زنبیل",
      href: "/filter?hasDiscount=true&sort=discount_desc",
    },
    {
      src: "/images/SlideDigital@1x.png",
      alt: "گوشی موبایل و محصولات دیجیتال زنبیل",
      href: `/filter?category=${mobileCategoryId}`,
    },
    {
      src: "/images/SlideFurniture@1x.png",
      alt: "مبلمان و لوازم خانه زنبیل",
      href: `/filter?category=${furnitureCategoryId}`,
    },
  ];
  const [activeIndex, setActiveIndex] = useState(0);
  const touchStartX = useRef<number | null>(null);
  const goTo = useCallback((index: number) => {
    setActiveIndex((index + campaigns.length) % campaigns.length);
  }, [campaigns.length]);

  useEffect(() => {
    const timer = window.setInterval(() => {
      setActiveIndex((index) => (index + 1) % campaigns.length);
    }, 6000);
    return () => window.clearInterval(timer);
  }, [campaigns.length]);

  const handlePointerDown = (event: React.PointerEvent<HTMLDivElement>) => {
    if (event.pointerType === "touch") touchStartX.current = event.clientX;
  };
  const handlePointerUp = (event: React.PointerEvent<HTMLDivElement>) => {
    if (touchStartX.current === null) return;
    const distance = event.clientX - touchStartX.current;
    touchStartX.current = null;
    if (Math.abs(distance) >= 40) goTo(activeIndex + (distance > 0 ? -1 : 1));
  };

  return (
    <section aria-label="پیشنهادهای ویژه" className="w-full">
      <div
        onPointerDown={handlePointerDown}
        onPointerUp={handlePointerUp}
        onPointerCancel={() => { touchStartX.current = null; }}
        className="relative aspect-video w-full touch-pan-y overflow-hidden rounded-lg sm:rounded-xl"
      >
        {campaigns.map((campaign, index) => (
          <Link
            key={campaign.src}
            href={campaign.href}
            aria-label={campaign.alt}
            aria-hidden={index !== activeIndex}
            tabIndex={index === activeIndex ? 0 : -1}
            className={`absolute inset-0 transition-opacity duration-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring motion-reduce:transition-none ${index === activeIndex ? "z-10 opacity-100" : "pointer-events-none opacity-0"}`}
          >
            <Image
              src={campaign.src}
              alt={campaign.alt}
              fill
              priority={index === 0}
              sizes="(max-width: 1023px) 100vw, 60vw"
              className="object-cover"
            />
          </Link>
        ))}

        <Button variant="default" size="icon" type="button" onClick={() => goTo(activeIndex - 1)} aria-label="اسلاید قبلی" className="absolute right-3 top-1/2 z-20 hidden h-10 w-10 -translate-y-1/2 rounded-full bg-primary text-primary-foreground shadow-md sm:flex">
          <ChevronRight aria-hidden="true" className="h-5 w-5" />
        </Button>
        <Button variant="default" size="icon" type="button" onClick={() => goTo(activeIndex + 1)} aria-label="اسلاید بعدی" className="absolute left-3 top-1/2 z-20 hidden h-10 w-10 -translate-y-1/2 rounded-full bg-primary text-primary-foreground shadow-md sm:flex">
          <ChevronLeft aria-hidden="true" className="h-5 w-5" />
        </Button>

        <div className="absolute inset-x-0 bottom-0 z-20 flex justify-center pb-3 sm:pb-4">
          <div className="flex items-center gap-2 rounded-full bg-black/45 px-3 py-2 backdrop-blur-sm">
            {campaigns.map((campaign, index) => (
              <button
                key={campaign.src}
                type="button"
                onClick={() => goTo(index)}
                aria-label={`رفتن به اسلاید ${index + 1}`}
                aria-current={index === activeIndex}
                className={`h-2 rounded-full transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white motion-reduce:transition-none ${index === activeIndex ? "w-6 bg-white" : "w-2 bg-white/70"}`}
              />
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
