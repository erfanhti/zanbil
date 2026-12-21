"use client";

import { useState, useEffect, useCallback, useRef } from "react";
import Link from "next/link";
import Image from "next/image";
import { sp } from "@/utils/replaceNumbers";
import {
  ShoppingBag,
  Sparkles,
  ShieldCheck,
  Truck,
  ChevronRight,
  ChevronLeft,
  ImageIcon,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";

const AUTOPLAY_INTERVAL = 5000;

interface HeroSlide {
  _id: string;
  name: string;
  images: {
    id: string;
    url: string;
  }[];
  finalPrice?: number;
  price: number;
  discount: number;
}

interface HeroBannerProps {
  slides: HeroSlide[];
}

function HeroBanner({ slides = [] }: HeroBannerProps) {
  const [activeIndex, setActiveIndex] = useState<number>(0);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const hasSlides = slides.length > 0;
  const slidesCount = slides.length;

  const goTo = useCallback(
    (index: number) => {
      if (!slidesCount) return;

      setActiveIndex(((index % slidesCount) + slidesCount) % slidesCount);
    },
    [slidesCount],
  );

  const next = useCallback(() => goTo(activeIndex + 1), [activeIndex, goTo]);

  const prev = useCallback(() => goTo(activeIndex - 1), [activeIndex, goTo]);

  useEffect(() => {
    if (!hasSlides || slidesCount <= 1) return;

    timerRef.current = setInterval(next, AUTOPLAY_INTERVAL);

    return () => {
      if (timerRef.current) {
        clearInterval(timerRef.current);
      }
    };
  }, [next, hasSlides, slidesCount]);

  const resetAutoplay = () => {
    if (timerRef.current) {
      clearInterval(timerRef.current);
    }

    if (slidesCount > 1) {
      timerRef.current = setInterval(next, AUTOPLAY_INTERVAL);
    }
  };

  const currentSlide = hasSlides ? slides[activeIndex] : null;

  return (
    <section className="relative mb-8 w-full overflow-hidden rounded-xl bg-linear-to-l from-brand-secondary via-primary to-brand p-4 text-primary-foreground sm:p-6 lg:py-10">
      <div aria-hidden="true" className="pointer-events-none absolute -top-16 -left-16 h-64 w-64 rounded-full bg-primary-foreground/20 blur-2xl" />
      <div aria-hidden="true" className="pointer-events-none absolute -bottom-20 -right-10 h-72 w-72 rounded-full bg-primary-foreground/15 blur-2xl" />

      <div className="relative container mx-auto px-4">
        <div className="grid grid-cols-1 items-center gap-6 lg:grid-cols-12">
          <div className="flex min-w-0 flex-col items-start gap-4 sm:gap-5 lg:col-span-6">
            <Badge variant="outline" className="h-auto gap-1.5 rounded-full border-primary-foreground/25 bg-primary-foreground/10 px-3 py-1.5 text-xs text-primary-foreground backdrop-blur-sm">
              <Sparkles aria-hidden="true" className="size-3.5" />
              فروشگاه اینترنتی نکست شاپ
            </Badge>

            <h1 className="text-2xl font-black leading-tight text-primary-foreground sm:text-3xl md:text-5xl">
              خرید آسان، تحویل سریع
              <br />
              <span className="text-primary-foreground/80">
                بهترین محصولات با بهترین قیمت
              </span>
            </h1>

            <p className="max-w-lg text-sm leading-relaxed text-primary-foreground/85 md:text-base">
              هزاران محصول متنوع با کیفیت تضمین‌شده و ارسال سریع، منتظر شماست.
              همین حالا خرید خود را شروع کنید.
            </p>

            <Button asChild variant="outline" className="h-11 min-h-11 gap-2 rounded-lg border-primary-foreground/40 bg-background px-5 font-bold text-primary shadow-lg hover:bg-accent hover:text-accent-foreground sm:px-6">
              <Link href="/filter">
                <ShoppingBag aria-hidden="true" className="size-5" />
                مشاهده محصولات
              </Link>
            </Button>

            <div className="flex flex-wrap items-center gap-x-4 gap-y-2 pt-1">
              <div className="flex items-center gap-2 text-xs font-medium text-primary-foreground/90">
                <ShieldCheck aria-hidden="true" className="size-4" />
                پرداخت امن
              </div>

              <div className="flex items-center gap-2 text-xs font-medium text-primary-foreground/90">
                <Truck aria-hidden="true" className="size-4" />
                ارسال سریع
              </div>
            </div>
          </div>

          {hasSlides && currentSlide && (
            <div className="min-w-0 lg:col-span-6">
              <div className="relative rounded-xl border border-primary-foreground/20 bg-primary-foreground/10 p-3 shadow-lg backdrop-blur-md sm:p-5">
                <Link
                  href={`/product/${currentSlide._id}`}
                  className="flex min-w-0 items-center gap-3 rounded-lg outline-none focus-visible:ring-2 focus-visible:ring-primary-foreground sm:gap-5"
                >
                  <div className="relative h-24 w-24 shrink-0 overflow-hidden rounded-lg bg-primary-foreground/15 sm:h-36 sm:w-36">
                    {currentSlide.images && currentSlide.images.length > 0 ? (
                      <Image
                        src={currentSlide.images[0].url}
                        alt={currentSlide.name}
                        fill
                        sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
                        className="object-cover"
                      />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center">
                        <ImageIcon aria-hidden="true" className="text-primary-foreground/50" size={40} />
                      </div>
                    )}
                  </div>

                  <div className="flex min-w-0 flex-col gap-2">
                    <Badge variant="accent" className="h-6 rounded-full px-2.5 text-[10px] font-black">
                      پرفروش‌ترین
                    </Badge>

                    <h3 className="line-clamp-1 text-lg font-bold text-primary-foreground">
                      {currentSlide.name}
                    </h3>

                    <div className="flex items-baseline gap-1.5">
                      <span className="text-lg font-black text-primary-foreground sm:text-xl">
                        {sp(currentSlide.finalPrice)}
                      </span>

                      <span className="text-xs text-primary-foreground/80">تومان</span>
                    </div>

                    {currentSlide.discount > 0 && (
                      <span className="text-xs text-primary-foreground/70 line-through">
                        {sp(currentSlide.price)} تومان
                      </span>
                    )}
                  </div>
                </Link>

                {slidesCount > 1 && (
                  <>
                    <Button
                      variant="outline"
                      size="icon-xs"
                      type="button"
                      onClick={() => {
                        prev();
                        resetAutoplay();
                      }}
                      aria-label="اسلاید قبلی"
                      className="absolute -right-3 top-1/2 -translate-y-1/2 rounded-full border-border/80 bg-background text-foreground shadow-md hover:bg-accent hover:text-accent-foreground motion-reduce:transition-none"
                    >
                      <ChevronRight aria-hidden="true" size={16} />
                    </Button>

                    <Button
                      variant="outline"
                      size="icon-xs"
                      type="button"
                      onClick={() => {
                        next();
                        resetAutoplay();
                      }}
                      aria-label="اسلاید بعدی"
                      className="absolute -left-3 top-1/2 -translate-y-1/2 rounded-full border-border/80 bg-background text-foreground shadow-md hover:bg-accent hover:text-accent-foreground motion-reduce:transition-none"
                    >
                      <ChevronLeft aria-hidden="true" size={16} />
                    </Button>

                    <div className="flex justify-center gap-1.5 mt-4">
                      {slides.map((_, i) => (
                        <button
                          key={i}
                          type="button"
                          onClick={() => {
                            goTo(i);
                            resetAutoplay();
                          }}
                          aria-label={`رفتن به اسلاید ${i + 1}`}
                          className={`h-1.5 rounded-full transition-all cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-foreground focus-visible:ring-offset-2 focus-visible:ring-offset-brand motion-reduce:transition-none ${
                            i === activeIndex
                              ? "bg-white w-6"
                              : "bg-white/40 w-1.5"
                          }`}
                        />
                      ))}
                    </div>
                  </>
                )}
              </div>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}

export default HeroBanner;
