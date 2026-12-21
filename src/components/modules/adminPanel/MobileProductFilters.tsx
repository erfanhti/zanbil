"use client";

import { useRef, useState } from "react";
import type { PointerEvent as ReactPointerEvent } from "react";
import { createPortal } from "react-dom";
import { Check, Filter, GripHorizontal, X } from "lucide-react";
import CategoryCombobox from "@/components/elements/CategoryCombobox";
import PriceFilter from "@/components/elements/PriceFilter";
import StyledSelect from "@/components/elements/StyledSelect";
import type { ProductFiltersController } from "@/hooks/useProductFilters";
import {
  discountOptions,
  sortOptions,
  statusOptions,
  stockOptions,
} from "./productFilterOptions";
import { e2p } from "@/utils/replaceNumbers";
import { Button } from "@/components/ui/button";

interface Category {
  name: string;
  _id: string;
  parentId?: string | null;
}

interface MobileProductFiltersProps {
  categoryList: Category[];
  filters: ProductFiltersController;
}

function MobileProductFilters({
  categoryList,
  filters,
}: MobileProductFiltersProps) {
  const [sheetSize, setSheetSize] = useState(2);
  const dragStartY = useRef<number | null>(null);
  const fieldClass = "flex min-w-0 flex-col gap-2";
  const labelClass = "text-sm font-medium text-foreground";
  const sheetHeights = ["68dvh", "84dvh", "100dvh"];

  const openSheet = () => {
    setSheetSize(2);
    filters.openMobileFilters();
  };

  const handleDragStart = (event: ReactPointerEvent<HTMLButtonElement>) => {
    dragStartY.current = event.clientY;
    event.currentTarget.setPointerCapture(event.pointerId);
  };

  const handleDragEnd = (event: ReactPointerEvent<HTMLButtonElement>) => {
    if (dragStartY.current === null) return;
    const deltaY = event.clientY - dragStartY.current;
    if (deltaY > 70) setSheetSize((size) => Math.max(0, size - 1));
    if (deltaY < -70) setSheetSize((size) => Math.min(2, size + 1));
    dragStartY.current = null;
  };

  return (
    <div className="sticky top-16 z-40 -mx-4 mb-3 bg-background/90 px-4 py-2 backdrop-blur-lg md:hidden">
      <Button
        type="button"
        onClick={openSheet}
        variant="outline"
        className="flex min-h-12 w-full items-center justify-between rounded-lg border-border bg-card px-4 py-3 text-sm font-semibold text-foreground shadow-sm"
      >
        <span className="flex items-center gap-2">
          <Filter aria-hidden="true" className="size-5 text-primary" />
          فیلتر و مرتب‌سازی
        </span>
        {filters.activeFilterCount > 0 && (
          <span className="flex h-6 min-w-6 items-center justify-center rounded-full bg-primary px-1.5 text-xs text-primary-foreground">
            {e2p(filters.activeFilterCount)}
          </span>
        )}
      </Button>

      {filters.mobileOpen &&
        typeof document !== "undefined" &&
        createPortal(
          <div
            className="fixed inset-0 z-100 flex items-end overscroll-contain bg-black/55 backdrop-blur-[2px]"
            onMouseDown={(event) => {
              if (event.target === event.currentTarget)
                filters.closeMobileFilters();
            }}
          >
            <section
              role="dialog"
              aria-modal="true"
              aria-labelledby="mobile-filter-title"
              dir="rtl"
              style={{ height: sheetHeights[sheetSize] }}
              className="flex w-full flex-col rounded-t-2xl border border-b-0 border-border bg-background shadow-[0_-16px_60px_rgba(0,0,0,0.2)] transition-[height] duration-300 ease-out"
            >
              <button
                type="button"
                aria-label="تغییر اندازه پنل فیلتر"
                onPointerDown={handleDragStart}
                onPointerUp={handleDragEnd}
                onPointerCancel={() => {
                  dragStartY.current = null;
                }}
                className="flex h-7 shrink-0 touch-none items-center justify-center cursor-ns-resize"
              >
                <GripHorizontal
                  size={30}
                  className="text-gray-300 dark:text-gray-600"
                />
              </button>

              <header className="flex shrink-0 items-center justify-between border-b border-border px-5 pb-3 pt-0">
                <div>
                  <h2
                    id="mobile-filter-title"
                    className="font-semibold text-foreground"
                  >
                    فیلتر و مرتب‌سازی
                  </h2>
                  <p className="mt-1 text-sm text-muted-foreground">
                    انتخاب‌ها پس از زدن دکمه اعمال می‌شوند
                  </p>
                </div>
                <Button
                  type="button"
                  variant="outline"
                  size="icon"
                  aria-label="بستن فیلترها"
                  onClick={filters.closeMobileFilters}
                  className="size-11 rounded-lg"
                >
                  <X className="size-5" />
                </Button>
              </header>

              <div className="min-h-0 flex-1 space-y-5 overflow-y-auto overscroll-contain p-5">
                <label className={fieldClass}>
                  <span className={labelClass}>ترتیب نمایش</span>
                  <StyledSelect
                    id="mobile-product-sort-filter"
                    options={sortOptions}
                    value={filters.draft.sort}
                    onChange={(value) => filters.updateDraft("sort", value)}
                    contentClassName="z-[110]"
                  />
                </label>
                <div className={fieldClass}>
                  <label
                    className={labelClass}
                    htmlFor="mobile-product-category-filter"
                  >
                    دسته‌بندی
                  </label>
                  <CategoryCombobox
                    id="mobile-product-category-filter"
                    categories={categoryList}
                    value={filters.draft.category}
                    emptyLabel="همه محصولات"
                    onChange={(value) => filters.updateDraft("category", value)}
                    className="h-11 rounded-lg [&>button]:h-11 [&>button]:rounded-lg"
                  />
                </div>
                <div className="rounded-lg border border-border bg-muted/30 p-4">
                  <PriceFilter
                    value={filters.draft.price}
                    onValueChange={(value) =>
                      filters.updateDraft("price", value)
                    }
                  />
                </div>
                <div className="grid grid-cols-1 gap-5 border-t border-border pt-5">
                  <label className={fieldClass}>
                    <span className={labelClass}>وضعیت نمایش</span>
                    <StyledSelect
                      id="mobile-product-status-filter"
                      options={statusOptions}
                      value={filters.draft.isActive}
                      onChange={(value) =>
                        filters.updateDraft("isActive", value)
                      }
                    contentClassName="z-[110]"
                    />
                  </label>
                  <label className={fieldClass}>
                    <span className={labelClass}>موجودی</span>
                    <StyledSelect
                      id="mobile-product-stock-filter"
                      options={stockOptions}
                      value={filters.draft.stock}
                      onChange={(value) => filters.updateDraft("stock", value)}
                    contentClassName="z-[110]"
                    />
                  </label>
                  <label className={fieldClass}>
                    <span className={labelClass}>نوع تخفیف</span>
                    <StyledSelect
                      id="mobile-product-discount-filter"
                      options={discountOptions}
                      value={filters.draft.discountType}
                      onChange={(value) =>
                        filters.updateDraft("discountType", value)
                      }
                    contentClassName="z-[110]"
                    />
                  </label>
                </div>
              </div>

              <footer className="flex shrink-0 gap-3 border-t border-border bg-popover px-4 pb-[max(1rem,env(safe-area-inset-bottom))] pt-4">
                <Button
                  type="button"
                  onClick={filters.applyDraft}
                  className="h-12 flex-1 gap-2 font-semibold"
                >
                  <Check size={17} />
                  اعمال فیلترها
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  onClick={filters.clearDraft}
                  className="h-12 px-4 font-semibold"
                >
                  پاک‌کردن
                </Button>
              </footer>
            </section>
          </div>,
          document.body,
        )}
    </div>
  );
}

export default MobileProductFilters;
