"use client";

import Image from "next/image";
import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { Button } from "@/components/ui/button";

const campaigns = [
  {
    src: "https://res.cloudinary.com/dya1coleg/image/upload/v1795640641/1795634628317_ao0zv6.jpg",
    alt: "بنر کمپین ویژه ۱",
    href: "/filter?hasDiscount=true&sort=discount_desc",
  },
  {
    src: "https://res.cloudinary.com/dya1coleg/image/upload/v1795640641/1795634831751_gyywwi.jpg",
    alt: "بنر کمپین ویژه ۲",
    href: "/filter?hasDiscount=true&sort=discount_desc",
  },
  {
    src: "https://res.cloudinary.com/dya1coleg/image/upload/v1795640639/1795634636103_dtvma2.jpg",
    alt: "بنر کمپین ویژه ۳",
    href: "/filter?hasDiscount=true&sort=discount_desc",
  },
  {
    src: "https://res.cloudinary.com/dya1coleg/image/upload/v1795640638/1795634818779_zrjyt7.jpg",
    alt: "بنر کمپین ویژه ۴",
    href: "/filter?hasDiscount=true&sort=discount_desc",
  },
  {
    src: "https://res.cloudinary.com/dya1coleg/image/upload/v1795640636/1795634594090_dvhknt.jpg",
    alt: "بنر کمپین ویژه ۵",
    href: "/filter?hasDiscount=true&sort=discount_desc",
  },
  {
    src: "https://res.cloudinary.com/dya1coleg/image/upload/v1795640636/1795634865578_tawpyn.jpg",
    alt: "بنر کمپین ویژه ۶",
    href: "/filter?hasDiscount=true&sort=discount_desc",
  },
  {
    src: "https://res.cloudinary.com/dya1coleg/image/upload/v1795640633/1795634620426_z2afmm.jpg",
    alt: "بنر کمپین ویژه ۷",
    href: "/filter?hasDiscount=true&sort=discount_desc",
  },
];

export default function HomeCampaignBanners() {
  const [activeIndex, setActiveIndex] = useState(0);
  const touchStartX = useRef<number | null>(null);
  const goTo = useCallback((index: number) => {
    setActiveIndex((index + campaigns.length) % campaigns.length);
  }, []);

  const handlePointerDown = (event: React.PointerEvent<HTMLDivElement>) => {
    if (event.pointerType === "touch") {
      touchStartX.current = event.clientX;
    }
  };

  const handlePointerUp = (event: React.PointerEvent<HTMLDivElement>) => {
    if (touchStartX.current === null) return;

    const distance = event.clientX - touchStartX.current;
    touchStartX.current = null;

    if (Math.abs(distance) < 40) return;

    if (distance > 0) {
      goTo(activeIndex - 1);
    } else {
      goTo(activeIndex + 1);
    }
  };

  useEffect(() => {
    const timer = window.setInterval(() => {
      setActiveIndex((index) => (index + 1) % campaigns.length);
    }, 6000);

    return () => window.clearInterval(timer);
  }, []);

  return (
    <section aria-label="پیشنهادهای ویژه" className="w-full">
      <div
        onPointerDown={handlePointerDown}
        onPointerUp={handlePointerUp}
        onPointerCancel={() => {
          touchStartX.current = null;
        }}
        className="relative -mx-4 -mt-4 aspect-[1.8] w-[calc(100%+2rem)] touch-pan-y overflow-hidden rounded-none sm:mx-0 sm:mt-0 sm:aspect-[1.6] sm:w-full sm:rounded-lg lg:aspect-[1.8]"
      >
        {campaigns.map((campaign, index) => (
          <Link
            key={campaign.src}
            href={campaign.href}
            aria-label={campaign.alt}
            aria-hidden={index !== activeIndex}
            tabIndex={index === activeIndex ? 0 : -1}
            className={`absolute inset-0 transition-opacity duration-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring motion-reduce:transition-none ${
              index === activeIndex
                ? "z-10 opacity-100"
                : "pointer-events-none opacity-0"
            }`}
          >
            <Image
              src={campaign.src}
              alt={campaign.alt}
              fill
              priority={index === 0}
              sizes="(max-width: 639px) 100vw, (max-width: 1279px) calc(100vw - 48px), 1200px"
              className="rounded-none sm:rounded-lg"
            />
          </Link>
        ))}

        <Button
          variant="default"
          size="icon"
          type="button"
          onClick={() => goTo(activeIndex - 1)}
          aria-label="اسلاید قبلی"
          className="absolute right-0! top-1/2 z-20 hidden h-9 w-9 -translate-y-1/2 rounded-full border-transparent bg-primary text-primary-foreground shadow-md transition-colors hover:bg-brand-secondary hover:text-primary-foreground focus-visible:ring-ring sm:right-4 sm:flex sm:h-11 sm:w-11 motion-reduce:transition-none"
        >
          <ChevronRight aria-hidden="true" className="h-5 w-5" />
        </Button>
        <Button
          variant="default"
          size="icon"
          type="button"
          onClick={() => goTo(activeIndex + 1)}
          aria-label="اسلاید بعدی"
          className="absolute left-0! top-1/2 z-20 hidden h-9 w-9 -translate-y-1/2 rounded-full border-transparent bg-primary text-primary-foreground shadow-md transition-colors hover:bg-brand-secondary hover:text-primary-foreground focus-visible:ring-ring sm:left-4 sm:flex sm:h-11 sm:w-11 motion-reduce:transition-none"
        >
          <ChevronLeft aria-hidden="true" className="h-5 w-5" />
        </Button>

        <div className="absolute bottom-2 left-1/2 z-20 flex -translate-x-1/2 items-center gap-2 rounded-full bg-black/25 px-3 py-2 backdrop-blur-sm sm:bottom-4">
          {campaigns.map((campaign, index) => (
            <button
              key={campaign.src}
              type="button"
              onClick={() => goTo(index)}
              aria-label={`رفتن به اسلاید ${index + 1}`}
              aria-current={index === activeIndex}
              className={`h-2 rounded-full transition-all motion-reduce:transition-none ${
                index === activeIndex ? "w-6 bg-white" : "w-2 bg-white/60"
              }`}
            />
          ))}
        </div>
      </div>
    </section>
  );
}
