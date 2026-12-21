import { Flame, Sparkles, PercentCircle } from "lucide-react";
import Link from "next/link";
import QuickCategories from "@/components/modules/mainPage/QuickCategories";
import SectionHeader from "@/components/modules/mainPage/SectionHeader";
import ProductRow from "@/components/modules/mainPage/ProductRow";
import RecentlyViewedSection from "@/components/modules/mainPage/RecentlyViewedSection";
import StatsCounterSection from "@/components/modules/mainPage/StatsCounterSection";
import ScrollReveal from "@/components/elements/ScrollReveal";
import HomeCampaignBanners from "@/components/modules/mainPage/HomeCampaignBanners";
import HomeCategoryPromos from "@/components/modules/mainPage/HomeCategoryPromos";
import HomeServiceBanners from "@/components/modules/mainPage/HomeServiceBanners";
import type { IProduct } from "@/models/Product";
import type { ICategory } from "@/models/Category";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";

interface HomePageProps {
  bestSelling: IProduct[];
  newest: IProduct[];
  discounted: IProduct[];
  categories: ICategory[];
}

function HomePage({
  bestSelling,
  newest,
  discounted,
  categories,
}: HomePageProps) {
  return (
    <div>
      <div className="container mx-auto flex flex-col gap-10 p-4 md:gap-14">
        <ScrollReveal>
          <section className="flex flex-col max-sm:-mx-4 max-sm:-mt-4 max-sm:rounded-none gap-4 overflow-hidden rounded-lg bg-linear-to-l from-brand-secondary via-primary to-brand p-4 text-primary-foreground shadow-lg sm:gap-6 sm:rounded-xl sm:p-6 lg:grid lg:grid-cols-[0.8fr_1.6fr] lg:items-center lg:gap-4 lg:p-7 xl:grid-cols-[0.75fr_1.75fr]">
            <div className="order-2 flex flex-col items-start gap-3 text-right sm:gap-4 lg:order-1 lg:pr-2">
              <Badge variant="outline" className="h-auto rounded-full border-primary-foreground/25 bg-primary-foreground/10 px-3 py-1.5 text-xs text-primary-foreground backdrop-blur-sm">
                فروشگاه اینترنتی نکست شاپ
              </Badge>
              <h1 className="text-2xl font-black leading-tight text-primary-foreground sm:text-3xl xl:text-4xl">
                خرید آسان، تحویل سریع
                <br />
                <span className="text-primary-foreground/80">
                  بهترین محصولات با بهترین قیمت
                </span>
              </h1>
              <p className="max-w-xl text-sm leading-7 text-primary-foreground/85 sm:text-base">
                هزاران محصول متنوع با کیفیت تضمین‌شده و ارسال سریع، منتظر شماست.
                همین حالا خرید خود را شروع کنید.
              </p>
              <div className="flex flex-wrap items-center gap-3 pt-1">
                <Button asChild variant="default" className="h-11 min-h-11 rounded-lg border-transparent bg-brand-accent px-4 font-bold text-accent-foreground shadow-md hover:bg-brand-accent hover:text-accent-foreground hover:shadow-lg">
                  <Link href="/filter">مشاهده محصولات</Link>
                </Button>
                <span className="text-xs font-medium text-primary-foreground/90 sm:text-sm">
                  پرداخت امن · ارسال سریع
                </span>
              </div>
            </div>
            <div className="order-1 lg:order-2">
              <HomeCampaignBanners />
            </div>
          </section>
        </ScrollReveal>

        {/* دسته‌بندی‌های سریع */}
        <ScrollReveal>
          <QuickCategories categories={categories} />
        </ScrollReveal>

        <ScrollReveal>
          <HomeCategoryPromos />
        </ScrollReveal>

        {/* پرفروش‌ترین محصولات */}
        {bestSelling?.length > 0 && (
          <ScrollReveal>
            <section>
              <SectionHeader
                icon={Flame}
                iconColor="bg-orange-500"
                title="پرفروش‌ترین محصولات"
                subtitle="محصولاتی که بیشترین استقبال را داشته‌اند"
                href="/filter?sort=discount_desc"
              />
              <ProductRow products={bestSelling} />
            </section>
          </ScrollReveal>
        )}

        <ScrollReveal>
          <HomeServiceBanners />
        </ScrollReveal>

        {/* محصولات تخفیف‌دار */}
        {discounted?.length > 0 && (
          <ScrollReveal>
            <section>
              <SectionHeader
                icon={PercentCircle}
                iconColor="bg-red-500"
                title="تخفیف‌های محدود"
                subtitle="تخفیف‌های جذاب"
                href="/filter?hasDiscount=true&sort=discount_desc"
              />
              <ProductRow products={discounted} />
            </section>
          </ScrollReveal>
        )}

        {/* جدیدترین محصولات */}
        {newest?.length > 0 && (
          <ScrollReveal>
            <section>
              <SectionHeader
                icon={Sparkles}
                iconColor="bg-sky-500"
                title="جدیدترین محصولات"
                subtitle="تازه‌ترین محصولات اضافه شده به فروشگاه"
                href="/filter?sort=newest"
              />
              <ProductRow products={newest} />
            </section>
          </ScrollReveal>
        )}

        {/* آمار فروشگاه */}
        <ScrollReveal>
          <StatsCounterSection />
        </ScrollReveal>

        {/* به‌تازگی بازدید شده (کلاینت-ساید، از localStorage) */}
        <ScrollReveal>
          <RecentlyViewedSection />
        </ScrollReveal>

        {/* حالت خالی کلی (اگر هیچ محصولی در فروشگاه نبود) */}
        {!bestSelling?.length && !newest?.length && !discounted?.length && (
          <Card className="flex flex-col items-center justify-center border-border bg-card px-6 py-16 text-center shadow-sm sm:py-20">
            <div className="mx-auto mb-4 flex size-20 items-center justify-center rounded-full bg-accent text-accent-foreground">
              <Sparkles aria-hidden="true" className="size-10" />
            </div>
            <h3 className="mb-2 text-xl font-bold text-foreground">
              هنوز محصولی ثبت نشده است
            </h3>
            <p className="text-sm text-muted-foreground">
              به زودی محصولات جذاب اینجا نمایش داده می‌شوند
            </p>
          </Card>
        )}
      </div>
    </div>
  );
}

export default HomePage;
