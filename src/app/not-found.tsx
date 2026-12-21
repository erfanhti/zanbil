import Link from "next/link";
import { SearchX } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";

export default function NotFound() {
  return (
    <main className="flex min-h-[70vh] items-center justify-center px-4 py-12">
      <Card className="w-full max-w-md items-center gap-0 rounded-lg p-6 text-center sm:p-8">
        <div className="mb-5 flex size-14 items-center justify-center rounded-lg bg-destructive/10 text-destructive">
          <SearchX aria-hidden="true" className="size-7" strokeWidth={1.8} />
        </div>
        <p className="mb-2 text-4xl font-bold leading-tight text-destructive sm:text-7xl">
          ۴۰۴
        </p>
        <h1 className="mb-2 text-xl font-semibold text-foreground">
          صفحهٔ موردنظر پیدا نشد
        </h1>
        <p className="mb-6 text-sm leading-7 text-muted-foreground">
          نشانی واردشده در دسترس نیست یا صفحه جابه‌جا شده است.
        </p>
        <Button asChild size="lg" className="min-h-11">
          <Link href="/">بازگشت به فروشگاه</Link>
        </Button>
      </Card>
    </main>
  );
}
