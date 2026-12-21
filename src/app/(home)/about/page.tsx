import { Store, Users, ShieldCheck } from "lucide-react";
import PublicInfoPage from "@/components/templates/mainPages/PublicInfoPage";
import { createPageMetadata } from "@/utils/metadata";
import type { Metadata } from "next";
import { Card } from "@/components/ui/card";

export const metadata: Metadata = createPageMetadata(
  "درباره ما",
  "با نکست شاپ و تجربه خرید آنلاین ساده، مطمئن و مشتری‌محور آن آشنا شوید.",
);

export default function AboutPage() {
  return (
    <PublicInfoPage
      eyebrow="آشنایی با نکست شاپ"
      title="درباره ما"
      description="نکست شاپ با هدف ساختن تجربه‌ای ساده، مطمئن و دوست‌داشتنی برای خرید آنلاین شکل گرفته است."
      icon={Store}
      designSystem
    >
      <div className="grid gap-6 sm:grid-cols-3">
        {[
          {
            icon: Users,
            title: "مشتری‌محوری",
            text: "نیاز و رضایت شما، مهم‌ترین بخش تصمیم‌های ماست.",
          },
          {
            icon: ShieldCheck,
            title: "اعتماد و کیفیت",
            text: "محصولات و خدمات را با دقت انتخاب و ارائه می‌کنیم.",
          },
          {
            icon: Store,
            title: "خرید آسان",
            text: "همه‌چیز را ساده کرده‌ایم تا خریدی لذت‌بخش داشته باشید.",
          },
        ].map(({ icon: Icon, title, text }) => (
          <Card
            key={title}
            className="gap-0 rounded-lg border-border bg-muted/30 p-5 shadow-none transition-colors hover:border-primary/40 hover:bg-muted/50 motion-reduce:transition-none"
          >
            <div className="mb-4 flex size-11 items-center justify-center rounded-lg bg-primary/10 text-primary">
              <Icon aria-hidden="true" size={24} />
            </div>
            <h2 className="mb-2 text-base font-semibold text-foreground">
              {title}
            </h2>
            <p className="text-sm leading-7 text-muted-foreground">
              {text}
            </p>
          </Card>
        ))}
      </div>
    </PublicInfoPage>
  );
}
