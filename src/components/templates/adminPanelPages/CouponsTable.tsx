"use client";

import { useState, useTransition, useCallback } from "react";
import {
  ChevronUp,
  ChevronDown,
  ChevronsUpDown,
  ChevronRight,
  ChevronLeft,
  RefreshCw,
  Info,
  MoreHorizontal,
  ArrowUpLeft,
} from "lucide-react";
import { getCouponsForDashboard } from "@/actions/dashboardActions";
import { e2p } from "@/utils/replaceNumbers";
import type { ICoupon } from "@/models/Coupon";
import { Button } from "@/components/ui/button";
import Link from "next/link";
import {
  Popover,
  PopoverContent,
  PopoverHeader,
  PopoverTitle,
  PopoverTrigger,
} from "@/components/ui/popover";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

// ─── helpers ─────────────────────────────────────────────────────────────────
function isExpired(c: SerializedCoupon) {
  return c.expiresAt && new Date(c.expiresAt) < new Date();
}
function isExhausted(c: SerializedCoupon) {
  return c.maxUse && c.used >= c.maxUse;
}
function getStatus(c: SerializedCoupon) {
  if (!c.isActive)
    return {
      label: "غیرفعال",
      cls: "bg-muted text-muted-foreground",
    };
  if (isExpired(c))
    return {
      label: "منقضی",
      cls: "bg-[#DC2626] text-white",
    };
  if (isExhausted(c))
    return {
      label: "تمام‌شده",
      cls: "bg-[#B45309] text-white",
    };
  return {
    label: "فعال",
    cls: "bg-[#15803D] text-white",
  };
}

// ─── SortIcon ────────────────────────────────────────────────────────────────

interface SortIconProps {
  col: string;
  sortBy: string;
  sortDir: string;
}

function SortIcon({ col, sortBy, sortDir }: SortIconProps) {
  if (sortBy !== col)
    return <ChevronsUpDown size={13} className="opacity-40" />;
  return sortDir === "desc" ? (
    <ChevronDown size={13} />
  ) : (
    <ChevronUp size={13} />
  );
}

// ─── UsageBar ────────────────────────────────────────────────────────────────

interface UsageBarProps {
  used: number;
  maxUse?: number | null;
}

function UsageBar({ used, maxUse }: UsageBarProps) {
  if (!maxUse) return null;
  const pct = Math.round((used / maxUse) * 100);
  return (
    <div className="h-1.5 w-20 overflow-hidden rounded-full bg-muted">
      <div
        className={`h-full rounded-full ${
          pct >= 90
            ? "bg-red-500"
            : pct >= 60
              ? "bg-yellow-500"
              : "bg-green-500"
        }`}
        style={{ width: `${Math.min(pct, 100)}%` }}
      />
    </div>
  );
}

// ─── Main ────────────────────────────────────────────────────────────────────
interface CouponsTableProps {
  initialData: {
    coupons: SerializedCoupon[];
    total: number;
    totalPages: number;
  };
}

export type SerializedCoupon = Omit<
  ICoupon,
  "expiresAt" | "createdAt" | "updatedAt"
> & {
  expiresAt: string | null;
  createdAt?: string;
  updatedAt?: string;
};

export default function CouponsTable({ initialData }: CouponsTableProps) {
  const [data, setData] = useState(initialData);
  const [sortBy, setSortBy] = useState("createdAt");
  const [sortDir, setSortDir] = useState<"asc" | "desc">("desc");
  const [page, setPage] = useState(1);
  const [isPending, startTransition] = useTransition();

  const fetchData = useCallback(
    ({ newSortBy = sortBy, newSortDir = sortDir, newPage = page } = {}) => {
      startTransition(async () => {
        const result = await getCouponsForDashboard({
          sortBy: newSortBy,
          sortDir: newSortDir,
          page: newPage,
          limit: 8,
        });
        setData(result);
      });
    },
    [sortBy, sortDir, page],
  );

  const handleSort = (col: string) => {
    const newDir = sortBy === col && sortDir === "desc" ? "asc" : "desc";
    setSortBy(col);
    setSortDir(newDir);
    fetchData({ newSortBy: col, newSortDir: newDir, newPage: 1 });
  };

  const handlePage = (p: number) => {
    setPage(p);
    fetchData({ newPage: p });
  };

  const { coupons, total, totalPages } = data;

  return (
    <section className="rounded-lg border border-border bg-card p-4 text-card-foreground shadow-[0_4px_12px_rgb(15_23_42_/_0.12)] dark:shadow-none sm:p-6">
      {/* Header */}
      <div className="mb-4 border-b border-border pb-4">
        <h2 className="flex items-center gap-2 text-xl leading-tight font-semibold text-foreground">
          <span className="h-6 w-1.5 rounded-full bg-[var(--ds-brand-accent)]" aria-hidden="true" />
          کدهای تخفیف
          <span className="rounded-full bg-muted px-2 py-1 text-sm font-normal text-muted-foreground">
            {e2p(total)} کد
          </span>
        </h2>
      </div>

      {/* Loading indicator */}
      {isPending && (
        <div role="status" className="mb-3 flex items-center gap-2 text-xs text-primary">
          <RefreshCw size={12} className="animate-spin" />
          در حال بارگذاری...
        </div>
      )}

      {/* Mobile rows */}
      <div className="space-y-3 md:hidden">
        {coupons.length === 0 ? (
          <div className="rounded-lg border border-border py-12 text-center text-sm text-muted-foreground">
            کدی یافت نشد
          </div>
        ) : (
          coupons.map((coupon) => {
            const status = getStatus(coupon);
            return (
              <article key={coupon._id} className="rounded-lg border border-border p-3">
                <div className="flex items-center justify-between gap-3">
                  <div className="flex min-w-0 items-center gap-2">
                    <span className="truncate rounded-lg bg-muted px-2 py-1 font-mono text-xs font-bold tracking-wider text-foreground">
                      {coupon.code}
                    </span>
                    <span className={`shrink-0 rounded-full px-2 py-1 text-xs font-medium ${status.cls}`}>
                      {status.label}
                    </span>
                  </div>
                  <div className="flex shrink-0 items-center gap-2">
                    <Popover>
                      <PopoverTrigger asChild>
                        <Button type="button" size="sm" variant="outline" className="min-h-11">
                          <Info className="size-4" />
                          جزئیات
                        </Button>
                      </PopoverTrigger>
                      <PopoverContent align="end" className="w-[min(20rem,calc(100vw-2rem))]">
                        <PopoverHeader>
                          <PopoverTitle>جزئیات کد تخفیف</PopoverTitle>
                        </PopoverHeader>
                        <div className="grid gap-3 text-sm">
                          <p><span className="text-muted-foreground">نوع کد: </span>{coupon.type === "free_shipping" ? "ارسال رایگان" : "تخفیف درصدی"}</p>
                          {coupon.type === "percentage" && <p><span className="text-muted-foreground">درصد تخفیف: </span>{e2p(coupon.percent)}٪</p>}
                          <p><span className="text-muted-foreground">استفاده شده: </span>{e2p(coupon.used)} بار</p>
                          <p><span className="text-muted-foreground">حداکثر استفاده: </span>{coupon.maxUse ? `${e2p(coupon.maxUse)} بار` : "نامحدود"}</p>
                          <p><span className="text-muted-foreground">انقضا: </span>{coupon.expiresAt ? e2p(new Date(coupon.expiresAt).toLocaleDateString("fa-IR")) : "بدون تاریخ انقضا"}</p>
                          <p><span className="text-muted-foreground">تاریخ ساخت: </span>{coupon.createdAt ? e2p(new Date(coupon.createdAt).toLocaleDateString("fa-IR")) : "—"}</p>
                        </div>
                      </PopoverContent>
                    </Popover>
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button type="button" size="icon" variant="outline" className="size-11" aria-label={`عملیات کد تخفیف ${coupon.code}`}>
                          <MoreHorizontal className="size-4" />
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end">
                        <DropdownMenuItem asChild>
                          <Link href="/panel/coupons">
                            <ArrowUpLeft className="size-4" />
                            مدیریت کدهای تخفیف
                          </Link>
                        </DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </div>
                </div>
                <p className="mt-2 text-sm font-semibold text-primary">
                  {coupon.type === "free_shipping"
                    ? "ارسال رایگان"
                    : `تخفیف درصدی · ${e2p(coupon.percent)}٪`}
                </p>
              </article>
            );
          })
        )}
      </div>

      {/* Desktop table */}
      <div className="hidden overflow-x-auto rounded-lg border border-border md:block">
        <table className="w-full text-right text-sm">
          <thead className="bg-muted/60 text-muted-foreground">
              <tr className="[&_th]:whitespace-nowrap [&_th]:px-4 [&_th]:py-4 [&_th]:text-sm [&_th]:font-semibold">
              <th>
                <button
                  onClick={() => handleSort("code")}
                  className="flex min-h-11 items-center gap-1 rounded-lg px-1 text-right transition-colors hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                >
                  کد تخفیف
                  <SortIcon col="code" sortBy={sortBy} sortDir={sortDir} />
                </button>
              </th>
              <th>
                <button
                  onClick={() => handleSort("percent")}
                  className="flex min-h-11 items-center gap-1 rounded-lg px-1 text-right transition-colors hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                >
                  درصد
                  <SortIcon col="percent" sortBy={sortBy} sortDir={sortDir} />
                </button>
              </th>
              <th>نوع کد</th>
              <th>استفاده شده</th>
              <th>حداکثر</th>
              <th>
                <button
                  onClick={() => handleSort("expiresAt")}
                  className="flex min-h-11 items-center gap-1 rounded-lg px-1 text-right transition-colors hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                >
                  انقضا
                  <SortIcon col="expiresAt" sortBy={sortBy} sortDir={sortDir} />
                </button>
              </th>
              <th>وضعیت</th>
              <th>
                <button
                  onClick={() => handleSort("createdAt")}
                  className="flex min-h-11 items-center gap-1 rounded-lg px-1 text-right transition-colors hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                >
                  تاریخ ساخت
                  <SortIcon col="createdAt" sortBy={sortBy} sortDir={sortDir} />
                </button>
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border">
            {coupons.length === 0 ? (
              <tr>
                <td
                  colSpan={8}
                  className="py-12 text-center text-sm text-muted-foreground"
                >
                  کدی یافت نشد
                </td>
              </tr>
            ) : (
              coupons.map((c) => {
                const status = getStatus(c);
                return (
                  <tr
                    key={c._id}
                    className="transition-colors hover:bg-muted/50 [&_td]:whitespace-nowrap [&_td]:px-4 [&_td]:py-4"
                  >
                    <td>
                      <span className="rounded-lg bg-muted px-2 py-1 font-mono text-xs font-bold tracking-wider text-foreground">
                        {c.code}
                      </span>
                    </td>
                    <td>
                      <span className="font-bold text-primary">
                        {e2p(c.percent)}٪
                      </span>
                    </td>
                    <td className="text-xs text-muted-foreground">
                      {c.type === "free_shipping" ? "ارسال رایگان" : "تخفیف درصدی"}
                    </td>
                    <td>
                      <div className="flex flex-col gap-1">
                        <span className="text-xs font-bold text-foreground">
                          {e2p(c.used)} بار
                        </span>
                        <UsageBar used={c.used} maxUse={c.maxUse} />
                      </div>
                    </td>
                    <td className="text-xs text-muted-foreground">
                      {c.maxUse ? e2p(c.maxUse) + " بار" : "نامحدود"}
                    </td>
                    <td className="text-xs text-muted-foreground">
                      {c.expiresAt
                        ? e2p(new Date(c.expiresAt).toLocaleDateString("fa-IR"))
                        : "—"}
                    </td>
                    <td>
                      <span
                        className={`text-xs px-2 py-1 rounded-full font-medium ${status.cls}`}
                      >
                        {status.label}
                      </span>
                    </td>
                    <td className="text-xs text-muted-foreground">
                      {c.createdAt
                        ? e2p(new Date(c.createdAt).toLocaleDateString("fa-IR"))
                        : "—"}
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="mt-4 flex items-center justify-between gap-4">
          <p className="text-xs text-muted-foreground">
            صفحه {e2p(page)} از {e2p(totalPages)}
          </p>
          <div className="flex items-center gap-2">
            <Button
              type="button"
              variant="outline"
              size="icon"
              disabled={page <= 1 || isPending}
              onClick={() => handlePage(page - 1)}
              aria-label="صفحهٔ قبل"
              className="size-11"
            >
              <ChevronRight size={14} />
            </Button>
            <Button
              type="button"
              variant="outline"
              size="icon"
              disabled={page >= totalPages || isPending}
              onClick={() => handlePage(page + 1)}
              aria-label="صفحهٔ بعد"
              className="size-11"
            >
              <ChevronLeft size={14} />
            </Button>
          </div>
        </div>
      )}
    </section>
  );
}
