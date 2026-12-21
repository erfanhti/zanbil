"use client";

import React, { useEffect, useState, useTransition } from "react";
import toast from "react-hot-toast";
import { sp, e2p } from "@/utils/replaceNumbers";
import OrderTimeline from "@/components/modules/mainPage/OrderTimeline";
import Link from "next/link";
import CancelOrderModal from "@/components/modules/modals/CancelOrderModal";
import { mapValueToLabel } from "@/utils/mapValueToLabel";
import { retryOrderPayment } from "@/actions/orderActions";
import Pagination from "@/components/modules/Pagination";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import PaymentStatusBadge from "@/components/modules/mainPage/PaymentStatusBadge";
import {
  ShoppingBag,
  ChevronDown,
  ChevronUp,
  Package,
  MapPin,
  Calendar,
  Copy,
  PackageCheck,
} from "lucide-react";
import type { IOrder } from "@/models/Order";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";

type OrderStatus =
  | "pending"
  | "confirmed"
  | "processing"
  | "shipped"
  | "delivered"
  | "cancelled";

interface UserOrdersPageProps {
  orders: IOrder[];
  currentPage: number;
  totalPages: number;
  totalOrders: number;
  activeFilter: "" | OrderStatus;
}

const STATUS_MAP: Record<
  OrderStatus,
  {
    label: string;
    variant: "warning" | "info" | "secondary" | "success" | "destructive";
  }
> = {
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
};

const FILTER_OPTIONS: {
  value: "" | OrderStatus;
  label: string;
}[] = [
  { value: "", label: "همه سفارشات" },
  { value: "pending", label: "در انتظار تایید" },
  { value: "processing", label: "در حال پردازش" },
  { value: "shipped", label: "ارسال شده" },
  { value: "delivered", label: "تحویل داده شده" },
  { value: "cancelled", label: "لغو شده" },
];

export default function UserOrdersPage({
  orders,
  currentPage,
  totalPages,
  totalOrders,
  activeFilter,
}: UserOrdersPageProps) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const [filter, setFilter] = useState<"" | OrderStatus>(activeFilter);
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [showCancelModal, setShowCancelModal] = useState(false);

  useEffect(() => {
    setFilter(activeFilter);
  }, [activeFilter]);

  const changeFilter = (value: "" | OrderStatus) => {
    const params = new URLSearchParams(searchParams.toString());
    params.delete("page");
    if (value) params.set("status", value);
    else params.delete("status");
    const query = params.toString();
    router.push(query ? `${pathname}?${query}` : pathname, { scroll: false });
  };

  const toggleExpand = (id) =>
    setExpandedId((prev) => (prev === id ? null : id));

  const handleCopyOrderNumber = async (orderNumber: string) => {
    try {
      await navigator.clipboard.writeText(orderNumber);
      toast.success("شماره سفارش کپی شد");
    } catch {
      toast.error("کپی شماره سفارش انجام نشد");
    }
  };

  return (
    <div className="space-y-6">
      {/* هدر */}
      <Card className="gap-0 border-border p-4 shadow-sm sm:p-6">
        <div className="flex items-start justify-between">
          <h2 className="mb-4 flex items-center gap-3 text-xl font-bold text-foreground">
            <span className="h-7 w-1.5 rounded-full bg-brand-accent"></span>
            سفارشات من
          </h2>
          <span className="rounded-lg bg-muted px-3 py-1 text-sm font-normal text-muted-foreground">
            کل سفارشات : {e2p(totalOrders)}
          </span>
        </div>
        {/* فیلتر */}
        <div className="flex flex-wrap gap-2">
          {FILTER_OPTIONS.map((opt) => (
            <Button
              type="button"
              key={opt.value}
              onClick={() => changeFilter(opt.value)}
              variant={filter === opt.value ? "default" : "outline"}
              className={`min-h-11 rounded-lg px-4 text-sm font-medium ${
                filter === opt.value
                  ? "border-primary"
                  : "border-border text-muted-foreground"
              }`}
            >
              {opt.label}
            </Button>
          ))}
        </div>
      </Card>

      {/* لیست سفارشات */}
      {orders.length === 0 ? (
        <Card className="items-center gap-0 border-border p-8 text-center shadow-sm sm:p-16">
          <Package className="mx-auto mb-4 size-12 text-muted-foreground" />
          <p className="mb-4 text-muted-foreground">سفارشی در این دسته‌بندی یافت نشد</p>
          <Button asChild className="min-h-11 px-6">
            <Link href="/">
            خرید کنید
            </Link>
          </Button>
        </Card>
      ) : (
        <div className="space-y-4">
          {orders.map((order) => (
            <div
              key={order._id}
              className="overflow-hidden rounded-xl border border-border bg-card text-card-foreground shadow-sm"
            >
              {/* هدر سفارش */}
              <div
                role="button"
                tabIndex={0}
                aria-expanded={expandedId === order._id}
                aria-label={`${expandedId === order._id ? "بستن" : "نمایش"} جزئیات سفارش ${order.orderNumber}`}
                onClick={() => toggleExpand(order._id)}
                onKeyDown={(event) => {
                  if (event.key === "Enter" || event.key === " ") {
                    event.preventDefault();
                    toggleExpand(order._id);
                  }
                }}
                className="flex w-full cursor-pointer items-center justify-between gap-2 p-2 transition-colors hover:bg-muted sm:p-4"
              >
                <div className="flex min-w-0 flex-1 items-center gap-2 sm:gap-4 text-right">
                  <div className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-primary/10">
                    <PackageCheck className="size-5 text-primary" />
                  </div>
                  <div className="min-w-0">
                    <div className="flex min-w-0 items-center gap-1 sm:gap-2 mb-1">
                      <p className="min-w-0 break-all font-mono text-[11px] text-muted-foreground sm:text-xs">
                        {order.orderNumber}
                      </p>
                      <Button
                        type="button"
                        variant="ghost"
                        size="icon-xs"
                        onClick={(event) => {
                          event.stopPropagation();
                          void handleCopyOrderNumber(order.orderNumber);
                        }}
                        onKeyDown={(event) => event.stopPropagation()}
                        aria-label="کپی شماره سفارش"
                        title="کپی شماره سفارش"
                        className="size-7 shrink-0 rounded-md bg-transparent text-muted-foreground hover:bg-transparent hover:text-primary"
                      >
                        <Copy className="w-3.5 h-3.5" aria-hidden="true" />
                      </Button>
                    </div>
                    <p className="font-bold text-foreground">
                      {sp(order.totalPrice)} تومان
                    </p>
                  </div>
                </div>

                <div className="shrink-0 flex items-center gap-1 sm:gap-3">
                  <Badge variant={STATUS_MAP[order.status].variant} className="hidden sm:inline-flex">
                    {STATUS_MAP[order.status]?.label}
                  </Badge>
                  <div className="text-left whitespace-nowrap">
                    <p className="text-[10px] text-muted-foreground sm:text-xs">
                      {order.createdAt &&
                        e2p(
                          new Date(order.createdAt).toLocaleDateString("fa-IR"),
                        )}
                    </p>
                    <p className="text-xs text-muted-foreground">
                      {e2p(order.products?.length || 0)} محصول
                    </p>
                  </div>
                  {expandedId === order._id ? (
                    <ChevronUp className="size-5 text-muted-foreground" />
                  ) : (
                    <ChevronDown className="size-5 text-muted-foreground" />
                  )}
                </div>
              </div>

              {/* وضعیت موبایل */}
              <div className="flex justify-end px-5 py-3">
                <RetryPaymentButton order={order} />
              </div>

              <div className="sm:hidden px-5 pb-3">
                <Badge variant={STATUS_MAP[order.status].variant}>
                  {STATUS_MAP[order.status]?.label}
                </Badge>
              </div>

              {/* جزئیات بازشونده */}
              {expandedId === order._id && (
                <div className="space-y-5 border-t border-border bg-muted/30 p-3">
                  {/* محصولات */}
                  <div>
                    <h4 className="mb-3 flex items-center gap-2 text-sm font-bold text-foreground">
                      <Package className="w-4 h-4" /> محصولات سفارش
                    </h4>
                    <div className="space-y-2">
                      {order.products?.map((product, i) => (
                        <div
                          key={i}
                          className="flex items-center justify-between gap-3 border-b border-border py-2 last:border-0"
                        >
                          <div>
                            <Link
                              href={`/product/${product?.productId}`}
                              className="text-sm font-medium text-primary hover:underline"
                            >
                              {product.name}
                            </Link>
                            <p className="text-xs text-muted-foreground">
                              {e2p(product.quantity)} عدد × {sp(product.price)}{" "}
                              تومان
                            </p>
                          </div>
                          <p className="text-sm font-bold text-foreground">
                            {sp(product.price * product.quantity)} تومان
                          </p>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Timeline پیگیری سفارش */}
                  <div>
                    <h4 className="mb-3 flex items-center gap-2 text-sm font-bold text-foreground">
                      <ShoppingBag className="w-4 h-4" /> مراحل پیگیری سفارش
                    </h4>
                    <div className="rounded-lg border border-border bg-card p-4">
                      <OrderTimeline
                        status={order.status}
                        statusHistory={order.statusHistory}
                        createdAt={order.createdAt ? order.createdAt : ""}
                      />
                    </div>
                  </div>

                  <PaymentStatusBadge
                    status={order.paymentStatus}
                    paymentMethod={order.paymentMethod}
                  />

                  {order.cancelReason && order.status === "cancelled" && (
                    <div className="rounded-lg border border-destructive/30 bg-destructive/10 p-4">
                      <div className="flex items-baseline gap-1.5">
                        <p className="mb-1 text-xs font-bold text-destructive">
                          دلیل لغو :
                        </p>
                        <p className="text-sm text-foreground">
                          {mapValueToLabel(order.cancelReason)}
                        </p>
                      </div>
                      <div className="flex items-baseline gap-1.5">
                        <p className="mb-1 text-xs font-bold text-destructive">
                          توضیحات :
                        </p>
                        <p className="text-sm text-foreground">
                          {order.cancelDescription}
                        </p>
                      </div>
                      <div className="flex items-baseline gap-1.5">
                        <p className="mb-1 text-xs font-bold text-destructive">
                          لغو کننده :
                        </p>
                        <p className="text-sm text-foreground">
                          {mapValueToLabel(order.whoCancelled)}
                        </p>
                      </div>
                    </div>
                  )}

                  {/* آدرس */}
                  <div>
                    <h4 className="mb-2 flex items-center gap-2 text-sm font-bold text-foreground">
                      <MapPin className="w-4 h-4" /> آدرس تحویل
                    </h4>
                    <div className="rounded-lg border border-border bg-card p-3 text-sm text-muted-foreground">
                      <p>
                        {order.shippingAddress?.title} —{" "}
                        {e2p(order.shippingAddress?.phoneNumber)}
                      </p>
                      <p className="mt-1">
                        {order.shippingAddress?.city}،{" "}
                        {order.shippingAddress?.fullAddress}
                      </p>
                      <p className="mt-1 text-xs text-muted-foreground">
                        کد پستی: {e2p(order.shippingAddress?.postalCode)}
                      </p>
                    </div>
                  </div>

                  {/* خلاصه مالی */}
                  <div className="space-y-2 rounded-lg border border-border bg-card p-4">
                    <div className="flex justify-between text-sm text-muted-foreground">
                      <span>جمع محصولات</span>
                      <span>{sp(order.subtotal)} تومان</span>
                    </div>
                    <div className="flex justify-between text-sm text-muted-foreground">
                      <span>هزینه ارسال</span>
                      <span>{sp(order.shippingCost)} تومان</span>
                    </div>
                    {order.discountAmount > 0 && (
                      <div className="flex justify-between text-sm text-success">
                        <span>تخفیف</span>
                        <span>- {sp(order.discountAmount)} تومان</span>
                      </div>
                    )}
                    <div className="mt-2 flex justify-between border-t border-border pt-2 font-bold text-foreground">
                      <span>جمع کل</span>
                      <span>{sp(order.totalPrice)} تومان</span>
                    </div>
                    {order.paymentStatus === "failed" && (
                      <div className="mt-2 flex items-center justify-between border-t border-border pt-4 font-bold text-foreground">
                        <span>پرداخت ناموفق</span>
                        <RetryPaymentButton order={order} />
                      </div>
                    )}
                    {order.status !== "cancelled" &&
                      order.status === "pending" && (
                        <div className="mt-2 flex items-center justify-between border-t border-border pt-4 font-bold text-foreground">
                          <span>عملیات</span>
                          <div className="flex items-center gap-2">
                            <RetryPaymentButton order={order} />
                            <Button
                              type="button"
                              variant="destructive"
                              onClick={() => setShowCancelModal(true)}
                              className="min-h-11 rounded-lg px-4 text-sm font-medium"
                            >
                              لغو سفارش
                            </Button>
                          </div>
                        </div>
                      )}
                  </div>

                  {/* شماره پیگیری */}
                  {order.trackingNumber && (
                    <div className="flex items-center gap-2 rounded-lg border border-primary/20 bg-primary/10 p-3 text-sm text-primary">
                      <Calendar className="w-4 h-4" />
                      شماره پیگیری:{" "}
                      <span className="font-mono font-bold">
                        {order.trackingNumber}
                      </span>
                    </div>
                  )}

                  {/* Cancel Modal */}
                  {showCancelModal && (
                    <CancelOrderModal
                      orderId={order._id}
                      orderNumber={order.orderNumber}
                      onClose={() => setShowCancelModal(false)}
                      onSuccess={() => setShowCancelModal(false)}
                      accessLevel={"USER"}
                    />
                  )}
                </div>
              )}
            </div>
          ))}
        </div>
      )}
      {totalPages > 1 && (
        <Pagination
          currentPage={currentPage}
          totalPages={totalPages}
        />
      )}
    </div>
  );
}

interface RetryPaymentButtonProps {
  order: IOrder;
}

function RetryPaymentButton({ order }: RetryPaymentButtonProps) {
  const [isPending, startTransition] = useTransition();
  const [expired, setExpired] = useState(false);
  const [remainingMs, setRemainingMs] = useState(0);
  const expiresAt = order.paymentExpiresAt
    ? new Date(order.paymentExpiresAt).getTime()
    : 0;

  useEffect(() => {
    const updateRemaining = () => {
      const remaining = Math.max(0, expiresAt - Date.now());
      setRemainingMs(remaining);
      setExpired(remaining === 0);
    };

    updateRemaining();
    const timer = window.setInterval(updateRemaining, 1000);
    return () => window.clearInterval(timer);
  }, [expiresAt]);

  const isFailedOrder =
    order.paymentMethod === "card" &&
    order.paymentStatus === "failed" &&
    order.status === "cancelled";
  const isPendingOrder =
    order.paymentMethod === "card" &&
    order.paymentStatus === "pending" &&
    order.status === "pending" &&
    Boolean(order.paymentExpiresAt);
  const isRetryableOrder = isFailedOrder || isPendingOrder;

  if (!isRetryableOrder) return null;

  const totalSeconds = Math.ceil(remainingMs / 1000);
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = totalSeconds % 60;

  const handleRetry = (event: React.MouseEvent<HTMLButtonElement>) => {
    event.stopPropagation();

    startTransition(async () => {
      const result = await retryOrderPayment(order._id);

      if (result.success === true && result.paymentUrl) {
        window.location.assign(result.paymentUrl);
        return;
      }

      if (result.success === false && result.message) {
        toast.error(result.message, { duration: 3500 });
      }
    });
  };

  return (
    <div className="flex flex-col items-start gap-2">
      {(isPendingOrder || isFailedOrder) && (
        <p
          className={`text-xs ${expired ? "text-destructive" : "text-muted-foreground"}`}
          aria-live="polite"
        >
          {expired
            ? "مهلت پرداخت این سفارش به پایان رسیده است."
            : `زمان باقی‌مانده برای پرداخت: ${e2p(`${String(minutes).padStart(2, "0")}:${String(seconds).padStart(2, "0")}`)}`}
        </p>
      )}
      <Button
        type="button"
        variant="outline"
        onClick={handleRetry}
        disabled={isPending || ((isPendingOrder || isFailedOrder) && expired)}
        className="min-h-11 rounded-lg border-warning/30 bg-warning/10 px-4 text-sm font-medium text-warning hover:border-warning hover:bg-warning hover:text-warning-foreground"
      >
        {isPending ? "در حال اتصال..." : "پرداخت مجدد"}
      </Button>
    </div>
  );
}
