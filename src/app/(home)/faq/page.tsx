import { HelpCircle } from "lucide-react";
import PublicInfoPage from "@/components/templates/mainPages/PublicInfoPage";
import { createPageMetadata } from "@/utils/metadata";
import type { Metadata } from "next";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";

export const metadata: Metadata = createPageMetadata(
  "سوالات متداول",
  "پاسخ سوالات متداول درباره سفارش، پرداخت، ارسال و بازگشت کالا در نکست شاپ.",
);


const questions = [
  {
    q: "چطور سفارش خود را پیگیری کنم؟",
    a: "از بخش پیگیری سفارش در سایت، کد سفارش خود را وارد کنید.",
  },
  {
    q: "روش‌های پرداخت چیست؟",
    a: "پرداخت آنلاین و پرداخت از کیف پول در نکست شاپ فعال است.",
  },
  {
    q: "آیا امکان مرجوعی کالا وجود دارد؟",
    a: "بله، مطابق شرایط بازگشت کالا می‌توانید درخواست خود را ثبت کنید.",
  },
  {
    q: "چطور با پشتیبانی تماس بگیرم؟",
    a: "از طریق صفحه تماس با ما یا تلفن پشتیبانی با ما در ارتباط باشید.",
  },
];

export default function FaqPage() {
  return (
    <PublicInfoPage
      eyebrow="پاسخ پرسش‌های شما"
      title="سوالات متداول"
      description="پاسخ کوتاه به پرسش‌هایی که بیشتر از ما پرسیده می‌شود."
      icon={HelpCircle}
      designSystem
    >
      <Accordion type="single" collapsible className="w-full">
        {questions.map(({ q, a }) => (
          <AccordionItem
            key={q}
            value={q}
            className="border-b border-border px-2 last:border-b-0"
          >
            <AccordionTrigger className="text-base font-semibold hover:no-underline">
              {q}
            </AccordionTrigger>
            <AccordionContent className="border-t border-border pt-4 text-sm leading-7 text-muted-foreground">
              {a}
            </AccordionContent>
          </AccordionItem>
        ))}
      </Accordion>
    </PublicInfoPage>
  );
}
