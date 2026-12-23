import Image from "next/image";

const services = [
  { src: "/images/Shipping@1x.png", alt: "ارسال سریع سفارش‌ها" },
  { src: "/images/Payment@1x.png", alt: "پرداخت امن اینترنتی" },
  { src: "/images/Return@1x.png", alt: "امکان بازگشت کالا" },
  { src: "/images/Support@1x.png", alt: "پشتیبانی و پاسخ‌گویی به مشتریان" },
];

export default function HomeServiceBanners() {
  return (
    <section aria-label="خدمات خرید" className="grid grid-cols-2 gap-2.5 sm:gap-4 lg:grid-cols-4">
      {services.map((service) => (
        <div key={service.src} className="relative aspect-[1.79] overflow-hidden rounded-lg border border-border bg-muted sm:rounded-xl">
          <Image
            src={service.src}
            alt={service.alt}
            fill
            sizes="(max-width: 639px) 48vw, (max-width: 1023px) 46vw, 25vw"
            className="object-cover"
          />
        </div>
      ))}
    </section>
  );
}
