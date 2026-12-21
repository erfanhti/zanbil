"use client";

import { X } from "lucide-react";
import { useRouter, usePathname, useSearchParams } from "next/navigation";
import { sp } from "@/utils/replaceNumbers";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";

interface Category {
  name: string;
  _id: string;
}

interface ActiveFilterChipsProps {
  categoryList: Category[];
}

type FilterLabelFunction = (value: string, categoryList: Category[]) => string;

type FilterKey =
  | "category"
  | "isActive"
  | "hasDiscount"
  | "stock"
  | "minPrice"
  | "maxPrice";

// نگاشت پارامترهای URL به برچسب‌های خوانا برای نمایش در چیپ‌ها
const FILTER_LABELS: Partial<Record<FilterKey, FilterLabelFunction>> = {
  category: (value, categoryList) =>
    categoryList?.find((c) => c._id === value)?.name || "دسته‌بندی",
  isActive: (value) => (value === "true" ? "فعال" : "غیرفعال"),
  hasDiscount: (value) => (value === "true" ? "دارای تخفیف" : "بدون تخفیف"),
  stock: (value) => (value === "true" ? "موجود" : "ناموجود"),
  minPrice: (value) => `از ${sp(value)} تومان`,
  maxPrice: (value) => `تا ${sp(value)} تومان`,
};

const IGNORED_KEYS = ["page", "sort", "view", "search"];

export default function ActiveFilterChips({
  categoryList,
}: ActiveFilterChipsProps) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  const activeEntries = Array.from(searchParams.entries()).filter(
    ([key, value]) =>
      !IGNORED_KEYS.includes(key as (typeof IGNORED_KEYS)[number]) && value,
  );

  if (activeEntries.length === 0) return null;

  const removeFilter = (key: string) => {
    const params = new URLSearchParams(searchParams.toString());
    params.delete(key);
    params.set("page", "1");
    router.replace(`${pathname}?${params.toString()}`, { scroll: false });
  };

  const clearAll = () => {
    const params = new URLSearchParams(searchParams.toString());
    activeEntries.forEach(([key]) => params.delete(key));
    params.set("page", "1");
    router.replace(`${pathname}?${params.toString()}`, { scroll: false });
  };

  return (
    <div className="mb-2 flex flex-wrap items-center gap-2">
      {activeEntries.map(([key, value]) => {
        const labelFn = FILTER_LABELS[key];
        const label = labelFn ? labelFn(value, categoryList) : "فیلتر فعال";

        return (
          <Badge
            key={key}
            variant="muted"
            className="h-8 rounded-full ps-3 pe-1 text-xs"
          >
            {label}
            <Button
              type="button"
              onClick={() => removeFilter(key)}
              variant="ghost"
              size="icon-sm"
              className="size-6 rounded-full hover:bg-transparent dark:hover:bg-transparent"
              aria-label={`حذف فیلتر ${label}`}
            >
              <X aria-hidden="true" />
            </Button>
          </Badge>
        );
      })}

      {activeEntries.length > 0 && (
        <Button
          type="button"
          onClick={clearAll}
          variant="link"
          size="sm"
          className="min-h-11 text-destructive"
        >
          پاک کردن همه
        </Button>
      )}
    </div>
  );
}
