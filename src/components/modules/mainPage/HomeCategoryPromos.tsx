import Image from "next/image";
import Link from "next/link";

export default function HomeCategoryPromos() {
  return (
    <section aria-label="پیشنهاد ویژه فروشگاه" className="w-full">
      <Link
        href="/filter"
        aria-label="مشاهده محصولات فروشگاه زنبیل"
        className="group relative mx-auto block aspect-[3] w-full overflow-hidden rounded-lg border border-border bg-muted shadow-sm outline-none transition-shadow duration-200 focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background motion-reduce:transition-none sm:rounded-xl"
      >
        <Image
          src="/images/MiddleWide@1x.png"
          alt="پیشنهادهای ویژه زنبیل برای خرید آسان و به‌صرفه"
          fill
          sizes="(max-width: 639px) 100vw, (max-width: 1023px) 90vw, 960px"
          className="object-cover"
        />
      </Link>
    </section>
  );
}
