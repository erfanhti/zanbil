"use client";

import { ArrowLeft } from "lucide-react";
import { useState, type ReactNode } from "react";
import { e2p, sp } from "@/utils/replaceNumbers";
import { mapValueToLabel } from "@/utils/mapValueToLabel";
import Link from "next/link";
import CancelOrderModal from "@/components/modules/modals/CancelOrderModal";
import OrderStatusStepper from "@/components/modules/adminPanel/OrderStatusStepper";

import type { IOrder } from "@/models/Order";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

// ─────────────────────────────────────────────
// Types
// ─────────────────────────────────────────────

interface PopulatedUser {
  _id: string;
  name: string;
  email: string;
}

type OrderDetail = Omit<IOrder, "userId"> & {
  _id: string;
  userId: PopulatedUser | null;
  shippingMethodLabel: string;
};

interface OrderDetailPageProps {
  order: OrderDetail;
}

interface StatusConfig {
  label: string;
  variant: "warning" | "info" | "secondary" | "success" | "destructive";
}

type PaymentStatus = IOrder["paymentStatus"];
type PaymentStatusMap = Record<PaymentStatus, StatusConfig>;

// ─────────────────────────────────────────────
// Maps
// ─────────────────────────────────────────────

const PAYMENT_STATUS_MAP: PaymentStatusMap = {
  pending: {
    label: "در انتظار پرداخت",
    variant: "warning",
  },

  verifying: {
    label: "در حال تایید شدن",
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
    label: "نیاز به بررسی",
    variant: "warning",
  },
};

// ─────────────────────────────────────────────
// Component
// ─────────────────────────────────────────────

export default function OrderDetailPage({ order }: OrderDetailPageProps) {
  const [showCancelModal, setShowCancelModal] = useState(false);

  const isCancelled = order.status === "cancelled";

  const canCancel =
    !isCancelled &&
    ["pending", "confirmed", "processing"].includes(order.status);

  return (
    <div className="flex min-h-screen flex-col gap-6">
      {/* Cancel Modal */}
      {showCancelModal && (
        <CancelOrderModal
          orderId={order._id}
          orderNumber={order.orderNumber}
          onClose={() => setShowCancelModal(false)}
          onSuccess={() => setShowCancelModal(false)}
          accessLevel="ADMIN"
        />
      )}

      {/* Header */}
      <Card className="gap-0 border-border p-0 shadow-sm">
        <CardHeader className="flex-row flex-wrap items-center justify-between gap-4 p-4 sm:p-6">
          <div>
            <CardTitle className="flex items-center gap-2 text-lg font-bold text-foreground">
              <span className="h-7 w-2 rounded-full bg-brand-accent" />
              جزئیات سفارش
            </CardTitle>

            <CardDescription className="mt-1 font-mono text-xs">
              {order.orderNumber}
            </CardDescription>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <Button
              type="button"
              onClick={() => setShowCancelModal(true)}
              disabled={!canCancel}
              variant="destructive"
              className="min-h-11 font-medium"
            >
              لغو سفارش
            </Button>

            <Button variant="outline" className="min-h-11" asChild>
              <Link href="/panel/orders">
                بازگشت
                <ArrowLeft size={18} />
              </Link>
            </Button>
          </div>
        </CardHeader>
      </Card>

      {/* Status */}
      <Card className="gap-0 border-border p-0 shadow-sm">
        <CardHeader className="border-b border-border bg-muted/30 p-4 sm:p-5">
          <CardTitle className="flex items-center gap-2 text-base font-bold text-foreground">
            <span className="h-5 w-2 rounded-full bg-brand-accent" />
            تغییر وضعیت سفارش
          </CardTitle>
        </CardHeader>

        <CardContent className="p-4 sm:p-5">
          <OrderStatusStepper
            orderId={order._id}
            status={order.status}
            statusHistory={order.statusHistory}
            createdAt={order.createdAt}
          />
        </CardContent>
      </Card>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        {/* Products */}
        <Card className="gap-0 overflow-hidden border-border p-0 shadow-sm lg:col-span-2">
          <CardHeader className="border-b border-border bg-muted/30 p-4 sm:p-5">
            <CardTitle className="flex items-center gap-2 text-base font-bold text-foreground">
              <span className="h-5 w-2 rounded-full bg-brand-accent" />
              محصولات سفارش
            </CardTitle>
          </CardHeader>

          <CardContent className="gap-0 divide-y divide-border p-0">
            {order.products.map((item, index) => (
              <div
                key={item.productId.toString()}
                className="flex items-center justify-between gap-3 p-3 transition-colors hover:bg-muted/60 sm:p-4"
              >
                <div className="flex items-center gap-3">
                  <Badge
                    variant="secondary"
                    className="size-8 rounded-lg p-0 text-sm font-bold"
                  >
                    {e2p(index + 1)}
                  </Badge>

                  <div>
                    <Button
                      variant="link"
                      className="h-auto p-0 font-medium"
                      asChild
                    >
                      <Link
                        href={`/panel/products/${item.productId.toString()}`}
                      >
                        {item.name}
                      </Link>
                    </Button>

                    <p className="mt-0.5 text-xs text-muted-foreground">
                      {e2p(item.quantity)} عدد × {sp(item.price)} تومان
                    </p>
                  </div>
                </div>

                <span className="shrink-0 font-bold text-foreground">
                  {sp(item.price * item.quantity)} تومان
                </span>
              </div>
            ))}
          </CardContent>

          {/* Financial Summary */}
          <CardContent className="gap-2 border-t border-border p-4 sm:p-5">
            <Row label="جمع محصولات" value={`${sp(order.subtotal)} تومان`} />

            {order.discountAmount > 0 && (
              <Row
                label={`تخفیف (${order.couponCode ?? "-"})`}
                value={`- ${sp(order.discountAmount)} تومان`}
                color="text-success"
              />
            )}

            <Row
              label="هزینه ارسال"
              value={`${sp(order.shippingCost)} تومان`}
            />

            <div className="flex justify-between gap-4 border-t border-border pt-3 font-bold text-foreground">
              <span>مبلغ نهایی</span>

              <span className="text-success">
                {sp(order.totalPrice)} تومان
              </span>
            </div>
          </CardContent>

          {/* Cancel Information */}
          {order.cancelReason && isCancelled && (
            <Alert
              variant="destructive"
              className="mx-4 mb-4 sm:mx-5 sm:mb-5"
            >
              <AlertTitle>اطلاعات لغو سفارش</AlertTitle>
              <AlertDescription className="grid gap-2">
                <InfoRow
                  label="دلیل لغو"
                  value={mapValueToLabel(order.cancelReason)}
                />

                <InfoRow label="توضیحات" value={order.cancelDescription} />

                <InfoRow label="لغو کننده" value={order.whoCancelled} />
              </AlertDescription>
            </Alert>
          )}
        </Card>

        {/* Sidebar */}
        <div className="flex flex-col gap-6">
          {/* Buyer */}
          <InfoCard title="اطلاعات خریدار">
            <InfoRow label="نام" value={order.userId?.name || "کاربر حذف‌شده"} />

            <InfoRow label="تلفن" value={order.shippingAddress.phoneNumber} />

            <InfoRow label="ایمیل" value={order.userId?.email || "-"} />
          </InfoCard>

          {/* Address */}
          <InfoCard title="آدرس تحویل">
            <InfoRow label="شهر" value={order.shippingAddress.city} />

            <InfoRow label="آدرس" value={order.shippingAddress.fullAddress} />

            <InfoRow label="کد پستی" value={order.shippingAddress.postalCode} />
          </InfoCard>

          {/* Order Details */}
          <InfoCard title="جزئیات سفارش">
            <InfoRow
              label="روش پرداخت"
              value={
                order.paymentMethod === "wallet"
                  ? "کیف پول"
                  : "درگاه پرداخت اینترنتی"
              }
            />

            <div className="flex items-center justify-between gap-3 text-sm">
              <span className="text-muted-foreground">
                وضعیت پرداخت
              </span>

              <Badge variant={PAYMENT_STATUS_MAP[order.paymentStatus].variant}>
                {PAYMENT_STATUS_MAP[order.paymentStatus].label}
              </Badge>
            </div>

            <InfoRow label="روش ارسال" value={order.shippingMethodLabel} />

            <InfoRow
              label="تاریخ ثبت"
              value={
                order.createdAt
                  ? new Date(order.createdAt).toLocaleString("fa-IR")
                  : "-"
              }
            />

            {order.notes && <InfoRow label="یادداشت" value={order.notes} />}
          </InfoCard>
        </div>
      </div>
    </div>
  );
}

// ─────────────────────────────────────────────
// Sub Components
// ─────────────────────────────────────────────

interface RowProps {
  label: string;
  value: string;
  color?: string;
}

function Row({
  label,
  value,
  color = "text-muted-foreground",
}: RowProps) {
  return (
    <div className={`flex justify-between text-sm ${color}`}>
      <span>{label}</span>
      <span>{value}</span>
    </div>
  );
}

interface InfoCardProps {
  title: string;
  children: ReactNode;
}

function InfoCard({ title, children }: InfoCardProps) {
  return (
    <Card className="gap-0 overflow-hidden border-border p-0 shadow-sm">
      <CardHeader className="border-b border-border bg-muted/30 p-4">
        <CardTitle className="flex items-center gap-2 text-sm font-bold text-foreground">
          <span className="h-5 w-2 rounded-full bg-brand-accent" />
          {title}
        </CardTitle>
      </CardHeader>

      <CardContent className="gap-3 p-4">{children}</CardContent>
    </Card>
  );
}

interface InfoRowProps {
  label: string;
  value: string | number | null | undefined;
}

function InfoRow({ label, value }: InfoRowProps) {
  return (
    <div className="flex justify-between gap-3 text-sm">
      <span className="shrink-0 text-muted-foreground">{label}</span>

      <span className="max-w-[60%] wrap-break-word text-left font-medium text-foreground">
        {e2p(String(value ?? "-"))}
      </span>
    </div>
  );
}

