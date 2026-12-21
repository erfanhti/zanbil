"use client";

import { useCallback } from "react";
import { useSearchParams, useRouter, usePathname } from "next/navigation";
import { ArrowUpDown } from "lucide-react";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";

function TopFilterSection() {
  const router = useRouter();
  const pathName = usePathname();
  const searchParams = useSearchParams();

  const currentSort = searchParams.get("sort") || "newest";

  const createQueryString = useCallback(
    (name: string, value: string) => {
      const params = new URLSearchParams(searchParams.toString());
      if (value) {
        params.set(name, value);
      } else {
        params.delete(name);
      }
      params.set("page", "1");
      return params.toString();
    },
    [searchParams],
  );

  const sortChangeHandler = (sortValue: string) => {
    const queryString = createQueryString("sort", sortValue);
    router.replace(`${pathName}?${queryString}`, { scroll: false });
  };

  const handleSortChange = (value: string) => {
    sortChangeHandler(value || currentSort);
  };

  type SortId =
    "newest" | "price_desc" | "price_asc" | "discount_desc" | "sales_desc";

  interface SortOptions {
    id: SortId;
    label: string;
  }

  const sortOptions: SortOptions[] = [
    { id: "newest", label: "جدیدترین" },
    { id: "price_desc", label: "بالاترین قیمت" },
    { id: "price_asc", label: "کمترین قیمت" },
    { id: "discount_desc", label: "بیشترین تخفیف" },
    { id: "sales_desc", label: "پرفروش ترین" },
  ];

  return (
    <div className="flex min-w-0 flex-1 flex-wrap items-center gap-3">
      <div className="hidden shrink-0 items-center gap-1 text-sm font-medium text-muted-foreground lg:flex">
        <ArrowUpDown aria-hidden="true" className="size-4" />
        <span>مرتب‌سازی بر اساس:</span>
      </div>

      <div className="min-w-0 flex-1 basis-0">
        <ToggleGroup
          type="single"
          value={currentSort}
          onValueChange={handleSortChange}
          aria-label="مرتب‌سازی محصولات"
          variant="outline"
          size="sm"
          dir="rtl"
          className="w-full flex-wrap justify-start gap-1.5"
        >
          {sortOptions.map((option) => {
            return (
              <ToggleGroupItem key={option.id} value={option.id} className="px-2 text-xs">
                {option.label}
              </ToggleGroupItem>
            );
          })}
        </ToggleGroup>
      </div>

    </div>
  );
}

export default TopFilterSection;
