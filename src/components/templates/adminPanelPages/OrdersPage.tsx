"use client";

import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useRef } from "react";
import Link from "next/link";
import { FileSearchCorner, Info, MoreHorizontal, Search } from "lucide-react";

import { e2p, sp, p2e } from "@/utils/replaceNumbers";
import Pagination from "@/components/modules/Pagination";
import type { IOrder, OrderStatus } from "@/models/Order";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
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

// ─────────────────────────────────────────────
// Types
// ─────────────────────────────────────────────

interface PopulatedUser {
  _id: string;
  name: string;
  email: string;
}

type OrderListItem = Omit<IOrder, "userId"> & {
  _id: string;
  userId: PopulatedUser | null;
};

interface OrderPageProps {
  orders: OrderListItem[];
  totalPages: number;
  totalOrders?: number;
  currentPage: number;
  currentStatus?: OrderStatus | "";
  currentSearch?: string;
}

interface StatusConfig {
  label: string;
  variant: "warning" | "info" | "secondary" | "success" | "destructive";
}

type PaymentStatus = IOrder["paymentStatus"];

// ─────────────────────────────────────────────
// Maps
// ─────────────────────────────────────────────

const STATUS_MAP = {
  pending: {
    label: "در انتظار تایید",
    variant: "warning",
  },

  confirmed: {
    label: "تایید شده",
    variant: "info",
  },

  processing: {
    label: "در حال پردازش",
    variant: "secondary",
  },

  shipped: {
    label: "ارسال شده",
    variant: "info",
  },

  delivered: {
    label: "تحویل داده شده",
    variant: "success",
  },

  cancelled: {
    label: "لغو شده",
    variant: "destructive",
  },
} satisfies Record<OrderStatus, StatusConfig>;

const PAYMENT_STATUS_MAP = {
  pending: {
    label: "در انتظار پرداخت",
    variant: "warning",
  },

  verifying: {
    label: "در حال بررسی پرداخت",
    variant: "info",
  },

  paid: {
    label: "پرداخت شده",
    variant: "success",
  },

  failed: {
    label: "ناموفق",
    variant: "destructive",
  },

  refunded: {
    label: "عودت به کیف پول کاربر",
    variant: "secondary",
  },

  needs_review: {
    label: "نیازمند بررسی",
    variant: "warning",
  },
} satisfies Record<PaymentStatus, StatusConfig>;

// ─────────────────────────────────────────────
// Component
// ─────────────────────────────────────────────

export default function OrdersPage({
  orders,
  totalPages = 1,
  currentPage = 1,
  totalOrders = 0,
  currentStatus = "",
  currentSearch = "",
}: OrderPageProps) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  const searchRef = useRef<HTMLInputElement>(null);

  // ─────────────────────────────────────────
  // URL Params
  // ─────────────────────────────────────────

  const updateParam = (key: string, value: string | undefined): void => {
    const params = new URLSearchParams(searchParams.toString());

    if (value?.trim()) {
      params.set(key, value.trim());
    } else {
      params.delete(key);
    }

    params.delete("page");

    const queryString = params.toString();

    router.replace(queryString ? `${pathname}?${queryString}` : pathname, {
      scroll: false,
    });
  };

  // ─────────────────────────────────────────
  // Search
  // ─────────────────────────────────────────

  const handleSearch = (): void => {
    const value = searchRef.current?.value ?? "";

    updateParam("search", p2e(value));
  };

  const handleSearchKeyDown = (
    event: React.KeyboardEvent<HTMLInputElement>,
  ): void => {
    if (event.key === "Enter") {
      handleSearch();
    }
  };

  // ─────────────────────────────────────────
  // Render
  // ─────────────────────────────────────────

  return (
    <Card className="gap-0 border-border p-0 shadow-sm">
      {/* Header */}
      <CardHeader className="flex-row flex-wrap items-center justify-between gap-3 border-b border-border bg-muted/30 p-4 sm:p-6">
        <div>
          <CardTitle className="flex items-center gap-3 text-xl font-bold text-foreground">
            <span className="h-8 w-2 rounded-full bg-brand-accent" />
            مدیریت سفارشات
          </CardTitle>
          <CardDescription className="mt-1">
            بررسی و مدیریت سفارش‌های فروشگاه
          </CardDescription>
        </div>

        <Badge variant="secondary" className="h-8 px-3 text-sm">
          تعداد کل: {e2p(totalOrders)} سفارش
        </Badge>
      </CardHeader>

      <CardContent className="gap-4 p-4 sm:p-6">
        {/* Status Filter */}
        <div className="flex flex-wrap gap-2">
          <Button
            type="button"
            onClick={() => updateParam("status", "")}
            variant={currentStatus === "" ? "default" : "outline"}
            className="min-h-11"
            aria-pressed={currentStatus === ""}
          >
            همه
          </Button>

          {(Object.entries(STATUS_MAP) as [OrderStatus, StatusConfig][]).map(
            ([status, config]) => (
              <Button
                key={status}
                type="button"
                onClick={() => updateParam("status", status)}
                variant={currentStatus === status ? "default" : "outline"}
                className="min-h-11"
                aria-pressed={currentStatus === status}
              >
                {config.label}
              </Button>
            ),
          )}
        </div>

      {/* Search */}
      <div className="flex flex-wrap justify-between gap-3">
        <Input
          ref={searchRef}
          type="text"
          defaultValue={currentSearch}
          placeholder="جستجو با شماره سفارش، نام یا شماره تلفن..."
          onKeyDown={handleSearchKeyDown}
          className="min-h-11 min-w-48 flex-1"
        />

        <Button
          type="button"
          onClick={handleSearch}
          size="icon"
          className="size-11"
          aria-label="جستجوی سفارش‌ها"
        >
          <Search className="size-4" />
        </Button>

        {currentSearch && (
          <Button
            type="button"
            onClick={() => {
              updateParam("search", "");

              if (searchRef.current) {
                searchRef.current.value = "";
              }
            }}
            variant="outline"
            size="sm"
            className="min-h-11"
          >
            پاک کردن
          </Button>
        )}
      </div>

      {/* Desktop table */}
      <div className="hidden overflow-hidden rounded-lg border border-border md:block">
        <Table className="text-right">
          <TableHeader className="bg-muted/50">
            <TableRow className="hover:bg-transparent">
              <TableHead className="w-12 text-center">#</TableHead>
              <TableHead className="text-center">شماره سفارش</TableHead>
              <TableHead className="text-center">خریدار</TableHead>
              <TableHead className="text-center">مبلغ کل</TableHead>
              <TableHead className="text-center">وضعیت سفارش</TableHead>
              <TableHead className="text-center">وضعیت پرداخت</TableHead>
              <TableHead className="text-center">تاریخ ثبت</TableHead>
              <TableHead className="text-center">عملیات</TableHead>
            </TableRow>
          </TableHeader>

          <TableBody>
            {orders.map((order, index) => {
              const rowNumber = index + 1 + (currentPage - 1) * 10;

              const statusConfig = STATUS_MAP[order.status];

              const paymentConfig = PAYMENT_STATUS_MAP[order.paymentStatus];

              return (
                <TableRow
                  key={order._id}
                  className="[&_td]:py-4 [&_td]:text-center"
                >
                  {/* Number */}
                  <TableCell>
                    <div className="font-medium text-foreground">
                      {e2p(rowNumber)}
                    </div>
                  </TableCell>

                  {/* Order Number */}
                  <TableCell>
                    <span className="font-mono text-sm text-muted-foreground">
                      {order.orderNumber}
                    </span>
                  </TableCell>

                  {/* Buyer */}
                  <TableCell>
                    <div className="font-medium text-foreground">
                      {order.userId?.name || "کاربر حذف‌شده"}
                    </div>

                    <div className="mt-0.5 text-sm text-muted-foreground">
                      {e2p(order.shippingAddress.phoneNumber)}
                    </div>
                  </TableCell>

                  {/* Total Price */}
                  <TableCell>
                    <span className="font-bold text-foreground">
                      {sp(order.totalPrice)} تومان
                    </span>
                  </TableCell>

                  {/* Order Status */}
                  <TableCell>
                    <Badge variant={statusConfig.variant}>
                      {statusConfig.label}
                    </Badge>
                  </TableCell>

                  {/* Payment Status */}
                  <TableCell>
                    <Badge variant={paymentConfig.variant}>
                      {paymentConfig.label}
                    </Badge>
                  </TableCell>

                  {/* Created At */}
                  <TableCell>
                    <div className="text-sm text-muted-foreground">
                      {order.createdAt
                        ? e2p(new Date(order.createdAt).toLocaleString("fa-IR"))
                        : "-"}
                    </div>
                  </TableCell>

                  {/* Actions */}
                  <TableCell>
                    <div className="flex items-center justify-center">
                      <Button variant="outline" size="sm" asChild>
                        <Link
                          href={`/panel/orders/${order._id}`}
                          title="مشاهده جزئیات"
                        >
                          جزئیات و ویرایش
                          <FileSearchCorner className="size-4" />
                        </Link>
                      </Button>
                    </div>
                  </TableCell>
                </TableRow>
              );
            })}
          </TableBody>
        </Table>
      </div>

      {/* Mobile order summaries */}
      <div className="divide-y divide-border overflow-hidden rounded-lg border border-border md:hidden">
        {orders.map((order, index) => {
          const rowNumber = index + 1 + (currentPage - 1) * 10;
          const statusConfig = STATUS_MAP[order.status];
          const paymentConfig = PAYMENT_STATUS_MAP[order.paymentStatus];

          return (
            <article key={order._id} className="space-y-3 p-4">
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0 space-y-1">
                  <p className="font-mono text-sm font-semibold text-foreground">
                    {order.orderNumber}
                  </p>
                  <p className="truncate text-sm text-muted-foreground">
                    {order.userId?.name || "کاربر حذف‌شده"}
                  </p>
                </div>
                <Badge variant={statusConfig.variant} className="shrink-0">
                  {statusConfig.label}
                </Badge>
              </div>

              <div className="flex items-center justify-between gap-3">
                <span className="text-xs text-muted-foreground">مبلغ کل</span>
                <span className="text-sm font-bold text-foreground">
                  {sp(order.totalPrice)} تومان
                </span>
              </div>

              <div className="flex items-center justify-between gap-2 border-t border-border pt-3">
                <span className="text-xs text-muted-foreground">
                  ردیف {e2p(rowNumber)}
                </span>
                <div className="flex items-center gap-2">
                  <Popover>
                    <PopoverTrigger asChild>
                      <Button
                        type="button"
                        size="sm"
                        variant="outline"
                        className="min-h-11"
                      >
                        <Info className="size-4" />
                        جزئیات
                      </Button>
                    </PopoverTrigger>
                    <PopoverContent
                      align="end"
                      className="w-[min(18rem,calc(100vw-2rem))]"
                    >
                      <PopoverHeader>
                        <PopoverTitle>جزئیات سفارش</PopoverTitle>
                      </PopoverHeader>
                      <div className="grid gap-3 text-sm">
                        <MobileOrderDetail
                          label="شماره سفارش"
                          value={order.orderNumber}
                        />
                        <MobileOrderDetail
                          label="شماره تماس خریدار"
                          value={e2p(order.shippingAddress.phoneNumber)}
                        />
                        <div className="flex items-center justify-between gap-3">
                          <span className="text-muted-foreground">وضعیت پرداخت</span>
                          <Badge variant={paymentConfig.variant}>
                            {paymentConfig.label}
                          </Badge>
                        </div>
                        <MobileOrderDetail
                          label="تاریخ ثبت"
                          value={
                            order.createdAt
                              ? e2p(new Date(order.createdAt).toLocaleString("fa-IR"))
                              : "-"
                          }
                        />
                      </div>
                    </PopoverContent>
                  </Popover>

                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <Button
                        type="button"
                        size="icon"
                        variant="outline"
                        className="size-11"
                        aria-label={`عملیات سفارش ${order.orderNumber}`}
                      >
                        <MoreHorizontal className="size-4" />
                      </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end">
                      <DropdownMenuItem asChild>
                        <Link href={`/panel/orders/${order._id}`}>
                          <FileSearchCorner className="size-4" />
                          مشاهده و ویرایش سفارش
                        </Link>
                      </DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>
                </div>
              </div>
            </article>
          );
        })}
      </div>

      {orders.length === 0 && (
        <div className="rounded-lg border border-border py-16 text-center text-muted-foreground" role="status">
          هیچ سفارشی یافت نشد.
        </div>
      )}

      {/* Pagination */}
      {totalPages > 1 && (
        <Pagination currentPage={currentPage} totalPages={totalPages} />
      )}
      </CardContent>
    </Card>
  );
}

interface MobileOrderDetailProps {
  label: string;
  value: string | undefined;
}

function MobileOrderDetail({ label, value }: MobileOrderDetailProps) {
  return (
    <div className="flex items-start justify-between gap-3">
      <span className="shrink-0 text-muted-foreground">{label}</span>
      <span className="text-left font-medium text-foreground">{value || "-"}</span>
    </div>
  );
}
