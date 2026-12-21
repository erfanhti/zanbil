"use client";

import { useEffect, useState } from "react";
import { useRouter, usePathname, useSearchParams } from "next/navigation";
import ProductCard from "@/components/modules/mainPage/ProductCard";
import ProductListItem from "@/components/modules/mainPage/ProductListItem";
import Pagination from "@/components/modules/Pagination";
import { Filter, LayoutGrid, List, Search } from "lucide-react";
import { sp } from "@/utils/replaceNumbers";
import SidebarFiltersSection from "@/components/modules/mainPage/SidebarFiltersSection";
import type { FilterDraftValues } from "@/components/modules/mainPage/SidebarFiltersSection";
import TopFilterSection from "@/components/modules/mainPage/TopFilterSection";
import ActiveFilterChips from "@/components/modules/mainPage/ActiveFilterChips";
import MobileFilterSheet from "@/components/modules/mainPage/MobileFilterSheet";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import type { IProduct } from "@/models/Product";
import type { ICategory } from "@/models/Category";

interface FilterCounts {
  category: Record<string, number>;
  discount: Record<string, number>;
  stock: Record<string, number>;
}

interface FilteredProductsPageProps {
  productList: IProduct[];
  categoryList: ICategory[];
  totalPages: number;
  currentPage: number;
  totalCount: number;
  currentView: "grid" | "list";
  filterCounts: FilterCounts;
}

const FILTER_DRAFT_KEYS: (keyof FilterDraftValues)[] = [
  "category",
  "hasDiscount",
  "stock",
  "minPrice",
  "maxPrice",
];

function createFilterDraft(searchParams: {
  get: (key: string) => string | null;
}): FilterDraftValues {
  return {
    category: searchParams.get("category") ?? "",
    hasDiscount: searchParams.get("hasDiscount") ?? "",
    stock: searchParams.get("stock") ?? "",
    minPrice: searchParams.get("minPrice") ?? "",
    maxPrice: searchParams.get("maxPrice") ?? "",
  };
}

function FilteredProductsPage({
  productList,
  categoryList,
  totalPages,
  currentPage,
  totalCount,
  currentView,
  filterCounts,
}: FilteredProductsPageProps) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  const [isMobileFilterOpen, setIsMobileFilterOpen] = useState(false);
  const [mobileFilterDraft, setMobileFilterDraft] = useState<FilterDraftValues>(
    () => createFilterDraft(searchParams),
  );
  const [isMobileFilterDraftDirty, setIsMobileFilterDraftDirty] =
    useState(false);
  const [clearAllMobileFilters, setClearAllMobileFilters] = useState(false);
  const searchParamsString = searchParams.toString();

  useEffect(() => {
    if (!isMobileFilterDraftDirty) {
      setMobileFilterDraft(
        createFilterDraft(new URLSearchParams(searchParamsString)),
      );
    }
  }, [isMobileFilterDraftDirty, searchParamsString]);

  const changeMobileFilterDraft = (
    name: keyof FilterDraftValues,
    value: string,
  ) => {
    setMobileFilterDraft((current) => ({ ...current, [name]: value }));
    setIsMobileFilterDraftDirty(true);
  };

  const clearMobileFilterDraft = () => {
    setMobileFilterDraft({
      category: "",
      hasDiscount: "",
      stock: "",
      minPrice: "",
      maxPrice: "",
    });
    setClearAllMobileFilters(true);
    setIsMobileFilterDraftDirty(true);
  };

  const applyMobileFilterDraft = () => {
    const params = new URLSearchParams(searchParamsString);
    FILTER_DRAFT_KEYS.forEach((key) => {
      const value = mobileFilterDraft[key];
      if (value) params.set(key, value);
      else params.delete(key);
    });
    if (clearAllMobileFilters) params.delete("isActive");
    params.set("page", "1");

    router.replace(`${pathname}?${params.toString()}`, { scroll: false });
    setIsMobileFilterDraftDirty(false);
    setClearAllMobileFilters(false);
    setIsMobileFilterOpen(false);
  };

  const changeViewHandler = (view: string) => {
    if (!view) return;
    const params = new URLSearchParams(searchParams.toString());
    params.set("view", view);
    router.replace(`${pathname}?${params.toString()}`, { scroll: false });
  };

  return (
    <div className="mx-auto w-full max-w-7xl px-2 py-4 sm:px-4">
      <div className="mobile-filter-sticky sticky top-17 z-40 mb-3 flex flex-wrap items-center justify-between gap-2 rounded-lg border border-border bg-card p-3 shadow-sm transition-[top] duration-300 motion-reduce:transition-none md:hidden backdrop-blur supports-backdrop-filter:bg-background/90">
        <h1 className="flex items-center gap-2 text-base font-semibold text-foreground">
          <Filter aria-hidden="true" className="size-5 text-primary" />
          فیلترها
        </h1>
        <Button
          type="button"
          variant="outline"
          className="min-h-11 max-w-full text-foreground"
          onClick={() => setIsMobileFilterOpen(true)}
        >
          <Filter aria-hidden="true" />
          بازکردن فیلترها
        </Button>
      </div>

      <div className="grid min-w-0 grid-cols-1 gap-4 md:grid-cols-12 md:gap-6">
        <aside className="hidden md:col-span-3 md:block">
          <Card className="sticky top-24 gap-0 p-0">
            <div className="flex items-center gap-2 border-b border-border bg-muted/40 p-4">
              <Filter aria-hidden="true" className="size-5 text-primary" />
              <h2 className="text-base font-semibold text-foreground">
                فیلترها
              </h2>
            </div>
            <div className="p-4">
              <SidebarFiltersSection
                categoryList={categoryList}
                filterCounts={filterCounts}
              />
            </div>
          </Card>
        </aside>

        <MobileFilterSheet
          isOpen={isMobileFilterOpen}
          onClose={() => setIsMobileFilterOpen(false)}
          onApply={applyMobileFilterDraft}
        >
          <SidebarFiltersSection
            categoryList={categoryList}
            filterCounts={filterCounts}
            deferred
            draftValues={mobileFilterDraft}
            onDraftChange={changeMobileFilterDraft}
            onDraftClear={clearMobileFilterDraft}
          />
        </MobileFilterSheet>

        <Card className="relative min-w-0 gap-0 p-0 md:col-span-9">
          <div className="flex flex-col gap-4 p-4 sm:p-6">
            <div className="flex items-center justify-between gap-3">
              <div className="flex items-center justify-start gap-3">
                <h2 className="shrink-0 text-xl font-semibold leading-tight text-foreground">
                  محصولات
                </h2>
                <Badge variant="muted" className="shrink-0 gap-1">
                  <span>{sp(totalCount)}</span>
                  <span>محصول</span>
                </Badge>
              </div>

              <div className="flex min-w-0 flex-wrap items-start gap-2 sm:items-center">
                <ToggleGroup
                  type="single"
                  value={currentView}
                  onValueChange={changeViewHandler}
                  aria-label="حالت نمایش محصولات"
                  variant="outline"
                  className="shrink-0 self-start sm:self-auto"
                >
                  <ToggleGroupItem
                    value="grid"
                    aria-label="نمایش شبکه‌ای"
                    className="size-11"
                  >
                    <LayoutGrid aria-hidden="true" />
                  </ToggleGroupItem>
                  <ToggleGroupItem
                    value="list"
                    aria-label="نمایش فهرستی"
                    className="size-11"
                  >
                    <List aria-hidden="true" />
                  </ToggleGroupItem>
                </ToggleGroup>
              </div>
            </div>
            <TopFilterSection />

            <ActiveFilterChips categoryList={categoryList} />

            {productList.length > 0 ? (
              <div className="flex flex-col gap-8">
                {currentView === "list" ? (
                  <div className="mt-2 flex flex-col gap-4">
                    {productList.map((product) => (
                      <ProductListItem key={product._id} product={product} />
                    ))}
                  </div>
                ) : (
                  <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 sm:gap-4 lg:grid-cols-2">
                    {productList.map((product) => (
                      <ProductCard key={product._id} product={product} />
                    ))}
                  </div>
                )}

                {totalPages > 1 && (
                  <div className="flex justify-center pt-2">
                    <Pagination
                      currentPage={currentPage}
                      totalPages={totalPages}
                    />
                  </div>
                )}
              </div>
            ) : (
              <div className="flex items-center justify-center py-16 md:py-24">
                <div className="max-w-md text-center">
                  <div className="mx-auto mb-4 flex size-20 items-center justify-center rounded-full bg-muted text-muted-foreground">
                    <Search aria-hidden="true" className="size-10" />
                  </div>
                  <h3 className="mb-2 text-xl font-semibold text-foreground md:text-2xl">
                    محصولی یافت نشد
                  </h3>
                  <p className="text-sm text-muted-foreground md:text-base">
                    لطفاً فیلترهای خود را تغییر دهید و دوباره سعی کنید
                  </p>
                </div>
              </div>
            )}
          </div>
        </Card>
      </div>
    </div>
  );
}

export default FilteredProductsPage;
