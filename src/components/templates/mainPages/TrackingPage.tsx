"use client";

import { useActionState } from "react";
import { Search, PackageSearch } from "lucide-react";
import { e2p } from "@/utils/replaceNumbers";
import OrderTimeline from "@/components/modules/mainPage/OrderTimeline";
import {
  trackOrder,
  type TrackOrderSuccess,
  type TrackOrderResult,
} from "@/actions/orderActions";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";

const initialState: TrackOrderResult = {
  success: false,
  message: "",
};

export default function TrackingPage() {
  const [state, formAction, isPending] = useActionState<
    TrackOrderResult,
    FormData
  >(trackOrder, initialState);

  return (
    <div className="min-h-[calc(100vh-180px)] px-4 py-10 sm:py-16">
      <div className="mx-auto max-w-4xl space-y-6">
        {/* عنوان صفحه */}
        <div className="text-center">
          <div className="flex justify-center mb-4">
            <div className="mx-auto mb-5 flex size-16 items-center justify-center rounded-lg bg-primary/10 text-primary">
              <PackageSearch className="shrink-0" size={32} strokeWidth={1.8} />
            </div>
          </div>
          <h1 className="mb-2 text-2xl font-bold text-foreground md:text-3xl">
            پیگیری سفارش
          </h1>
          <p className="text-sm text-muted-foreground">
            شماره سفارش خود را وارد کنید تا از آخرین وضعیت آن مطلع شوید
          </p>
        </div>

        {/* فرم جستجو */}
        <Card className="rounded-lg p-4 sm:p-6">
        <form action={formAction} className="flex flex-col gap-3 sm:flex-row">
          <div className="relative flex-1">
            <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center pr-3 text-muted-foreground">
              <Search size={20} />
            </div>
            <Input
              type="text"
              name="orderNumber"
              placeholder="مثلاً: ORD-1234567890-ABCDEFG"
              defaultValue={state.success ? state.order.orderNumber : ""}
              className="h-12 pe-11 pr-10"
            />
          </div>
          <Button
            type="submit"
            disabled={isPending}
            size="lg"
            className="min-h-12 gap-2 px-6 font-semibold"
          >
            {isPending ? (
              <>
                <span aria-hidden="true" className="size-5 animate-spin rounded-full border-2 border-primary-foreground/30 border-t-primary-foreground motion-reduce:animate-none" />
                در حال جستجو
              </>
            ) : (
              "پیگیری سفارش"
            )}
          </Button>
        </form>
        </Card>

        {/* پیام خطا */}
        {state.success === false && state.message && (
          <Alert variant="destructive" className="text-center">
            <AlertDescription className="font-medium">
              {state.message}
            </AlertDescription>
          </Alert>
        )}

        {/* نتیجه */}
        {state.success === true && state?.order && (
          <OrderResult order={state.order} />
        )}
      </div>
    </div>
  );
}

const STATUS_MAP: Record<string, { label: string; variant: "warning" | "info" | "success" | "destructive" }> = {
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
    variant: "info",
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

function OrderResult({ order }: { order: TrackOrderSuccess["order"] }) {
  return (
    <Card className="gap-0 overflow-hidden rounded-lg p-0 animate-in fade-in zoom-in-95 duration-300 motion-reduce:animate-none">
      {/* هدر نتیجه */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border p-5">
        <div>
          <p className="mb-1 font-mono text-xs text-muted-foreground">
            {order.orderNumber}
          </p>
          <p className="text-xs text-muted-foreground">
            تاریخ ثبت:{" "}
            {e2p(new Date(order.createdAt).toLocaleDateString("fa-IR"))}
          </p>
        </div>
        <Badge variant={STATUS_MAP[order.status]?.variant ?? "muted"} className="h-8 rounded-full px-3 text-sm">
          {STATUS_MAP[order.status]?.label}
        </Badge>
      </div>

      {/* Timeline */}
      <div className="border-b border-border p-5">
        <h4 className="mb-4 text-sm font-semibold text-foreground">
          مراحل پیگیری سفارش
        </h4>
        <OrderTimeline
          status={order.status}
          statusHistory={order.statusHistory}
          createdAt={order.createdAt}
        />
      </div>
    </Card>
  );
}
