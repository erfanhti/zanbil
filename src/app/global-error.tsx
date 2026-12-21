"use client";

import "./globals.css";
import vazir from "@/utils/fonts";
import { CircleAlert, RotateCcw } from "lucide-react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <html lang="fa" dir="rtl">
      <body className={`${vazir.className} antialiased`}>
        <main className="flex min-h-screen items-center justify-center bg-background px-4 py-12 text-foreground">
          <Card className="w-full max-w-md items-center gap-0 rounded-lg p-6 text-center sm:p-8">
            <div className="mb-5 flex size-14 items-center justify-center rounded-lg bg-destructive/10 text-destructive">
              <CircleAlert
                aria-hidden="true"
                className="size-7"
                strokeWidth={1.8}
              />
            </div>
            <h1 className="mb-3 text-xl font-semibold text-foreground sm:text-2xl">
              مشکلی در کل برنامه پیش آمد
            </h1>
            <p className="mb-6 text-sm leading-7 text-muted-foreground">
              متاسفانه مشکلی در پردازش درخواست شما پیش آمد. لطفاً دوباره تلاش
              کنید.
            </p>
            <div className="flex w-full flex-col justify-center gap-3 sm:flex-row">
              <Button onClick={reset} className="min-h-11 gap-2">
                <RotateCcw aria-hidden="true" className="size-4" />
                تلاش مجدد
              </Button>
              <Button asChild variant="outline" className="min-h-11">
                <Link href="/">بازگشت به خانه</Link>
              </Button>
            </div>
          </Card>
        </main>
      </body>
    </html>
  );
}
