"use client";

import { Heart, Handbag } from "lucide-react";
import Link from "next/link";
import { useEffect, useState } from "react";

const Footer = () => {
  const [currentYear, setCurrentYear] = useState<number | null>(null);

  useEffect(() => {
    setCurrentYear(new Date().getFullYear());
  }, []);

  const socialMediaIconStyle =
    "inline-flex size-11 items-center justify-center rounded-lg border border-primary-foreground/15 bg-primary-foreground/10 text-primary-foreground/75 transition-colors duration-200 hover:bg-primary-foreground/15 hover:text-primary-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-foreground motion-reduce:transition-none";
  return (
    <footer className="w-full border-t border-secondary bg-secondary py-8 text-secondary-foreground rtl">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* بخش اصلی فوتر */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8 mb-10">
          {/* ستون اول: درباره برند */}
          <div className="flex flex-col space-y-4 md:col-span-1">
            <div className="flex items-center gap-2 text-secondary-foreground font-bold text-xl">
              <Link href="/" className="flex items-center gap-2.5 rounded-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-foreground">
                <div className="rounded-xl bg-brand-accent p-2.5 text-primary-foreground">
                  <Handbag size={26} color="white" strokeWidth={2} />
                </div>
                <div className="flex flex-col">
                  <span className="text-xl font-black tracking-tight leading-none">
                    زنبیل
                  </span>
                  <span className="text-[10px] font-bold tracking-widest text-secondary-foreground/70 uppercase">
                    Zanbil
                  </span>
                </div>
              </Link>
            </div>
            <p className="text-sm leading-relaxed text-secondary-foreground/80">
              ما در تلاشیم تا بهترین خدمات و تجربه‌ی کاربری را در دنیای وب برای
              شما خلق کنیم. خلاقیت، مأموریت ماست.
            </p>
          </div>

          {/* ستون دوم: دسترسی سریع */}
          <div>
            <h3 className="mb-4 border-r-2 border-brand-accent pr-2 text-base font-semibold text-secondary-foreground">
              دسترسی سریع
            </h3>
            <ul className="space-y-2 text-sm text-secondary-foreground/80">
              <li>
                <Link
                  href="/"
                  className="flex min-h-11 items-center rounded-lg px-2 transition-colors duration-200 hover:text-primary-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-foreground motion-reduce:transition-none"
                >
                  صفحه اصلی
                </Link>
              </li>
              <li>
                <Link
                  href="/services"
                  className="flex min-h-11 items-center rounded-lg px-2 transition-colors duration-200 hover:text-primary-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-foreground motion-reduce:transition-none"
                >
                  خدمات ما
                </Link>
              </li>
              <li>
                <Link
                  href="/tracking"
                  className="flex min-h-11 items-center rounded-lg px-2 transition-colors duration-200 hover:text-primary-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-foreground motion-reduce:transition-none"
                >
                  پیگیری سفارش
                </Link>
              </li>
            </ul>
          </div>

          {/* ستون سوم: پشتیبانی */}
          <div>
            <h3 className="mb-4 border-r-2 border-brand-accent pr-2 text-base font-semibold text-secondary-foreground">
              پشتیبانی
            </h3>
            <ul className="space-y-2 text-sm text-secondary-foreground/80">
              <li>
                <Link
                  href="/faq"
                  className="flex min-h-11 items-center rounded-lg px-2 transition-colors duration-200 hover:text-primary-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-foreground motion-reduce:transition-none"
                >
                  سوالات متداول
                </Link>
              </li>
              <li>
                <Link
                  href="/contact"
                  className="flex min-h-11 items-center rounded-lg px-2 transition-colors duration-200 hover:text-primary-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-foreground motion-reduce:transition-none"
                >
                  تماس با ما
                </Link>
              </li>
              <li>
                <Link
                  href="/about"
                  className="flex min-h-11 items-center rounded-lg px-2 transition-colors duration-200 hover:text-primary-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-foreground motion-reduce:transition-none"
                >
                  درباره ما
                </Link>
              </li>
            </ul>
          </div>

          <div className="flex flex-col space-y-4">
            <h3 className="border-r-2 border-brand-accent pr-2 text-base font-semibold text-secondary-foreground">
              همراه ما باشید
            </h3>
            <p className="text-sm text-secondary-foreground/80">
              آخرین اخبار و به‌روزرسانی‌ها را دنبال کنید.
            </p>
            <div className="flex items-center gap-4">
              <a
                href="https://github.com/erfanhti"
                aria-label="Github"
                className={socialMediaIconStyle}
              >
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  width="18"
                  height="18"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <path d="M15 22v-4a4.8 4.8 0 0 0-1-3.5c3 0 6-2 6-5.5.08-1.25-.27-2.48-1-3.5.28-1.15.28-2.35 0-3.5 0 0-1 0-3 1.5-2.64-.5-5.36-.5-8 0C6 2 5 2 5 2c-.3 1.15-.3 2.35 0 3.5A5.403 5.403 0 0 0 4 9c0 3.5 3 5.5 6 5.5-.39.49-.68 1.05-.85 1.65-.17.6-.22 1.23-.15 1.85v4" />
                  <path d="M9 18c-4.51 2-5-2-7-2" />
                </svg>
              </a>

              <a
                href="https://www.instagram.com/erfan.hatami?jplx=MW54ZjRuYmhseTBseQ=="
                aria-label="Instagram"
                className={socialMediaIconStyle}
              >
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  width="18"
                  height="18"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <rect width="20" height="20" x="2" y="2" rx="5" ry="5" />
                  <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
                  <line x1="17.5" x2="17.51" y1="6.5" y2="6.5" />
                </svg>
              </a>

              <a
                href="https://t.me/erfan_hti"
                aria-label="Telegram"
                className={socialMediaIconStyle}
              >
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  width="18"
                  height="18"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <line x1="22" x2="11" y1="2" y2="13" />
                  <polygon points="22 2 15 22 11 13 2 9 22 2" />
                </svg>
              </a>
            </div>
          </div>
        </div>

        <div className="mt-2 flex flex-col items-center justify-between gap-4 border-t border-secondary-foreground/20 pt-6 text-xs text-secondary-foreground/75 sm:flex-row">
          <div>
            <p>© {currentYear ?? ""} تمام حقوق این وب‌سایت محفوظ است.</p>
          </div>
          <div className="flex items-center gap-1 text-secondary-foreground/75">
            <span>طراحی شده با</span>
            <Heart
              size={12}
              className="animate-pulse fill-brand-accent text-brand-accent motion-reduce:animate-none"
            />
            <span>توسط عرفان حاتمی</span>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
