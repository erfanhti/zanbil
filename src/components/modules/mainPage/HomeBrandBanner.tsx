import Image from "next/image";
import Link from "next/link";

export default function HomeBrandBanner() {
  return (
    <section className="container mx-auto mb-8 px-4 sm:mb-10">
      <Link
        href="/filter"
        aria-label="مشاهده محصولات نکست شاپ"
        className="group relative block aspect-[1.79] overflow-hidden rounded-lg border border-border bg-muted shadow-sm outline-none transition-shadow duration-200 focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background motion-reduce:transition-none sm:rounded-xl lg:aspect-[2.3]"
      >
        <Image
          src="/images/photo_2026-11-23_00-34-16.jpg"
          alt="نکست شاپ؛ خرید آسان و تحویل سریع"
          fill
          priority
          sizes="100vw"
          className="object-cover transition-transform duration-300 group-hover:scale-[1.015] motion-reduce:transition-none"
        />
      </Link>
    </section>
  );
}
