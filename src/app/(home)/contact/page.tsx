import { Clock, Mail, MapPin, Phone } from "lucide-react";
import PublicInfoPage from "@/components/templates/mainPages/PublicInfoPage";
import { createPageMetadata } from "@/utils/metadata";
import type { Metadata } from "next";
import { Card } from "@/components/ui/card";

export const metadata: Metadata = createPageMetadata(
  "تماس با ما",
  "برای دریافت راهنمایی و پشتیبانی خرید آنلاین با تیم نکست شاپ در ارتباط باشید.",
);


export default function ContactPage() {
  return (
    <PublicInfoPage
      eyebrow="در کنار شما هستیم"
      title="تماس با ما"
      description="سوالی دارید یا به راهنمایی نیاز دارید؟ همکاران ما با خوشحالی پاسخ‌گوی شما هستند."
      icon={Phone}
      designSystem
    >
      <div className="grid gap-4 sm:grid-cols-2">
        {[
          { icon: Phone, title: "تلفن پشتیبانی", text: "۰۲۱-۱۲۳۴۵۶۷۸" },
          { icon: Mail, title: "ایمیل", text: "support@nextshop.ir" },
          {
            icon: MapPin,
            title: "نشانی",
            text: "تهران، خیابان ولیعصر، مجتمع نکست شاپ",
          },
          {
            icon: Clock,
            title: "ساعات پاسخ‌گویی",
            text: "شنبه تا پنجشنبه، ۹ تا ۱۸",
          },
        ].map(({ icon: Icon, title, text }) => (
          <Card
            key={title}
            className="flex-row items-start gap-4 rounded-lg border-border bg-muted/30 p-5 shadow-none transition-colors hover:border-primary/40 hover:bg-muted/50 motion-reduce:transition-none"
          >
            <div className="mt-0.5 flex size-11 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary">
              <Icon aria-hidden="true" size={22} />
            </div>
            <div className="min-w-0">
              <h2 className="mb-1 text-base font-semibold text-foreground">
                {title}
              </h2>
              <p className="break-words text-sm leading-7 text-muted-foreground">
                {text}
              </p>
            </div>
          </Card>
        ))}
      </div>
    </PublicInfoPage>
  );
}
