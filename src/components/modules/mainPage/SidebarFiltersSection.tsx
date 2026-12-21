"use client";

import { useCallback, useState } from "react";
import { useSearchParams, useRouter, usePathname } from "next/navigation";
import PriceFilter from "@/components/elements/PriceFilter";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import FilterAccordion from "./FilterAccordion";
import { e2p } from "@/utils/replaceNumbers";
import { ChevronDown, X } from "lucide-react";
import { cn } from "@/lib/utils";

interface Category {
  _id: string;
  name: string;
  parentId?: string | null;
}

interface FilterCounts {
  category?: Record<string, number>;
  discount?: Record<string, number>;
  stock?: Record<string, number>;
}

interface SidebarFiltersSectionProps {
  categoryList: Category[];
  filterCounts?: FilterCounts;
  deferred?: boolean;
  draftValues?: FilterDraftValues;
  onDraftChange?: (name: FilterDraftKey, value: string) => void;
  onDraftClear?: () => void;
}

export interface FilterDraftValues {
  category: string;
  hasDiscount: string;
  stock: string;
  minPrice: string;
  maxPrice: string;
}

type FilterDraftKey = keyof FilterDraftValues;

const getFilterOptionClassName = (isSelected: boolean) =>
  cn(
    "flex min-h-11 w-full cursor-pointer items-center justify-between gap-3 rounded-[8px] px-2 py-2 text-start text-sm transition-colors duration-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background",
    isSelected
      ? "bg-primary/10 font-semibold text-primary"
      : "text-foreground hover:bg-muted",
  );

function SidebarFiltersSection({
  categoryList,
  filterCounts = {},
  deferred = false,
  draftValues,
  onDraftChange,
  onDraftClear,
}: SidebarFiltersSectionProps) {
  const router = useRouter();
  const pathName = usePathname();
  const searchParams = useSearchParams();

  const categoryCounts = filterCounts?.category ?? {};
  const discountCounts = filterCounts?.discount ?? {};
  const stockCounts = filterCounts?.stock ?? {};

  const createQueryString = useCallback(
    (name: string, value: string) => {
      const params = new URLSearchParams(searchParams.toString());
      if (value) params.set(name, value);
      else params.delete(name);
      params.set("page", "1");
      return params.toString();
    },
    [searchParams],
  );

  const filterChangeHandler = (name: FilterDraftKey, value: string) => {
    if (deferred) {
      onDraftChange?.(name, value);
      return;
    }

    const queryString = createQueryString(name, value);
    router.replace(`${pathName}?${queryString}`, { scroll: false });
  };

  const clearFiltersHandler = () => {
    if (deferred) {
      onDraftClear?.();
      return;
    }

    const params = new URLSearchParams(searchParams.toString());
    Array.from(params.keys()).forEach((key) => {
      if (
        key !== "search" &&
        key !== "page" &&
        key !== "sort" &&
        key !== "view"
      )
        params.delete(key);
    });
    router.push(
      params.toString() ? `${pathName}?${params.toString()}` : pathName,
      { scroll: false },
    );
  };

  const hasAppliedFilter =
    searchParams
      .toString()
      .replace(/search=[^&]*&?/, "")
      .replace(/sort=[^&]*&?/, "")
      .replace(/view=[^&]*&?/, "")
      .replace(/page=[^&]*&?/, "").length > 0;

  const hasFilter = deferred
    ? Boolean(
        draftValues?.category ||
          draftValues?.hasDiscount ||
          draftValues?.stock ||
          draftValues?.minPrice ||
          draftValues?.maxPrice ||
          searchParams.get("isActive"),
      )
    : hasAppliedFilter;

  const currentCategory = deferred
    ? draftValues?.category ?? ""
    : searchParams?.get("category") || "";
  const currentDiscount = deferred
    ? draftValues?.hasDiscount ?? ""
    : searchParams?.get("hasDiscount") || "";
  const currentStock = deferred
    ? draftValues?.stock ?? ""
    : searchParams?.get("stock") || "";

  return (
    <div
      className={cn(
        "flex flex-col gap-1",
        deferred ? "max-h-none overflow-visible" : "max-h-150 overflow-y-auto no-scrollbar",
      )}
    >
      {/* قیمت */}
      <FilterAccordion title="محدوده قیمت">
        <PriceFilter
          value={
            deferred
              ? [
                  Number(draftValues?.minPrice || 0),
                  Number(draftValues?.maxPrice || 1_000_000_000),
                ]
              : undefined
          }
          onValueChange={
            deferred
              ? ([minPrice, maxPrice]) => {
                  onDraftChange?.("minPrice", String(minPrice));
                  onDraftChange?.("maxPrice", String(maxPrice));
                }
              : undefined
          }
        />
      </FilterAccordion>

      {/* دسته بندی */}
      <FilterAccordion title="دسته بندی" defaultOpen={true}>
        <div className="flex flex-col gap-0.5 max-h-56 overflow-y-auto no-scrollbar">
          <button
            type="button"
            onClick={() => filterChangeHandler("category", "")}
            aria-pressed={currentCategory === ""}
            className={getFilterOptionClassName(currentCategory === "")}
          >
            <span>همه محصولات</span>
          </button>
          <CategoryFilterTree
            nodes={buildCategoryTree(categoryList)}
            currentCategory={currentCategory}
            categoryCounts={categoryCounts}
            onSelect={(id) => filterChangeHandler("category", id)}
          />
        </div>
      </FilterAccordion>

      {/* وضعیت تخفیف */}
      <FilterAccordion title="وضعیت تخفیف">
        <div className="flex flex-col gap-0.5">
          <button
            type="button"
            onClick={() => filterChangeHandler("hasDiscount", "")}
            aria-pressed={currentDiscount === ""}
            className={getFilterOptionClassName(currentDiscount === "")}
          >
            <span>همه</span>
          </button>
          <button
            type="button"
            onClick={() => filterChangeHandler("hasDiscount", "true")}
            aria-pressed={currentDiscount === "true"}
            className={getFilterOptionClassName(currentDiscount === "true")}
          >
            <span>تخفیف دارد</span>
            <Badge variant="muted">
              {e2p(discountCounts["true"] || 0)}
            </Badge>
          </button>
          <button
            type="button"
            onClick={() => filterChangeHandler("hasDiscount", "false")}
            aria-pressed={currentDiscount === "false"}
            className={getFilterOptionClassName(currentDiscount === "false")}
          >
            <span>تخفیف ندارد</span>
            <Badge variant="muted">
              {e2p(discountCounts["false"] || 0)}
            </Badge>
          </button>
        </div>
      </FilterAccordion>

      {/* موجودی */}
      <FilterAccordion title="موجودی">
        <div className="flex flex-col gap-0.5">
          <button
            type="button"
            onClick={() => filterChangeHandler("stock", "")}
            aria-pressed={currentStock === ""}
            className={getFilterOptionClassName(currentStock === "")}
          >
            <span>همه</span>
          </button>
          <button
            type="button"
            onClick={() => filterChangeHandler("stock", "true")}
            aria-pressed={currentStock === "true"}
            className={getFilterOptionClassName(currentStock === "true")}
          >
            <span>موجود</span>
            <Badge variant="muted">
              {e2p(stockCounts["true"] || 0)}
            </Badge>
          </button>
          <button
            type="button"
            onClick={() => filterChangeHandler("stock", "false")}
            aria-pressed={currentStock === "false"}
            className={getFilterOptionClassName(currentStock === "false")}
          >
            <span>ناموجود</span>
            <Badge variant="muted">
              {e2p(stockCounts["false"] || 0)}
            </Badge>
          </button>
        </div>
      </FilterAccordion>

      <div className="pt-3">
        <Button
          type="button"
          variant="destructive"
          size="sm"
          onClick={clearFiltersHandler}
          disabled={!hasFilter}
          className="min-h-11 w-full"
        >
          <span>پاکسازی تمام فیلترها</span>
          <X aria-hidden="true" />
        </Button>
      </div>
    </div>
  );
}

export default SidebarFiltersSection;

interface CategoryTreeNode {
  category: Category;
  children: CategoryTreeNode[];
}

function buildCategoryTree(categories: Category[]): CategoryTreeNode[] {
  const nodes = new Map<string, CategoryTreeNode>();
  categories.forEach((category) =>
    nodes.set(category._id, { category, children: [] }),
  );
  const roots: CategoryTreeNode[] = [];
  categories.forEach((category) => {
    const node = nodes.get(category._id);
    if (!node) return;
    if (category.parentId && nodes.has(category.parentId))
      nodes.get(category.parentId)?.children.push(node);
    else roots.push(node);
  });
  return roots;
}

interface CategoryFilterTreeProps {
  nodes: CategoryTreeNode[];
  currentCategory: string;
  categoryCounts: Record<string, number>;
  onSelect: (id: string) => void;
}

function CategoryFilterTree({
  nodes,
  currentCategory,
  categoryCounts,
  onSelect,
}: CategoryFilterTreeProps) {
  const [expanded, setExpanded] = useState<Set<string>>(new Set());
  return (
    <div className="flex flex-col gap-1">
      {nodes.map((node) => {
        const isExpanded = expanded.has(node.category._id);
        const isActive = currentCategory === node.category._id;
        return (
          <div key={node.category._id}>
            <div className="flex items-center gap-1">
              <button
                type="button"
                onClick={() => onSelect(node.category._id)}
                aria-pressed={isActive}
                className={getFilterOptionClassName(isActive)}
              >
                <span className="font-semibold">{node.category.name}</span>
                <Badge variant="muted">
                  {e2p(categoryCounts[node.category._id] || 0)}
                </Badge>
              </button>
              {node.children.length > 0 && (
                <button
                  type="button"
                  onClick={() =>
                    setExpanded((old) => {
                      const next = new Set(old);
                      if (next.has(node.category._id))
                        next.delete(node.category._id);
                      else next.add(node.category._id);
                      return next;
                    })
                  }
                  className="inline-flex size-11 shrink-0 items-center justify-center rounded-lg text-muted-foreground transition-colors duration-300 hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
                  aria-expanded={isExpanded}
                  aria-label={isExpanded ? "بستن زیرشاخه‌ها" : "نمایش زیرشاخه‌ها"}
                >
                  <ChevronDown
                    size={16}
                    className={cn(
                      "transition-transform duration-300 motion-reduce:transition-none",
                      isExpanded && "rotate-180",
                    )}
                  />
                </button>
              )}
            </div>
            {isExpanded && (
              <div className="ms-3 border-s border-border ps-2">
                <CategoryFilterTree
                  nodes={node.children}
                  currentCategory={currentCategory}
                  categoryCounts={categoryCounts}
                  onSelect={onSelect}
                />
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}
