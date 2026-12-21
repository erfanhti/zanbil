"use client";

import { useState, useTransition } from "react";
import {
  Check,
  Clock,
  PackageSearch,
  Truck,
  PackageCheck,
  AlertTriangle,
  Loader2,
  X,
} from "lucide-react";
import { updateOrderStatus } from "@/actions/orderActions";
import { e2p } from "@/utils/replaceNumbers";
import toast from "react-hot-toast";
import { type OrderStatus } from "@/models/Order";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

interface IStatusHistory {
  status: string;
  changedAt?: Date | string;
}

interface OrderStatusStepperProps {
  orderId: string;
  status: string;
  statusHistory: IStatusHistory[];
  createdAt?: Date | string;
}

type StepStatus = Exclude<OrderStatus, "cancelled">;

interface StatusStep {
  key: StepStatus;
  label: string;
  icon: typeof Clock;
}

const STEPS: StatusStep[] = [
  { key: "pending", label: "در انتظار", icon: Clock },
  { key: "confirmed", label: "تایید شده", icon: Check },
  { key: "processing", label: "در حال پردازش", icon: PackageSearch },
  { key: "shipped", label: "ارسال شده", icon: Truck },
  { key: "delivered", label: "تحویل داده شده", icon: PackageCheck },
];

export default function OrderStatusStepper({
  orderId,
  status,
  statusHistory,
  createdAt,
}: OrderStatusStepperProps) {
  const [isPending, startTransition] = useTransition();
  const [pendingStatus, setPendingStatus] = useState<StepStatus | null>(null);

  const isCancelled = status === "cancelled";
  const currentIndex = STEPS.findIndex((s) => s.key === status);

  // پیدا کردن تاریخ هر مرحله از statusHistory، در غیر این‌صورت fallback به createdAt برای مرحله اول
  const getDateForStep = (stepKey: string, stepIndex: number) => {
    const found = statusHistory?.find((h) => h.status === stepKey);
    if (found) return found.changedAt;
    if (stepIndex === 0) return createdAt;
    return null;
  };

  const handleSelect = (stepKey: StepStatus): void => {
    if (isCancelled || isPending || stepKey === status) return;
    setPendingStatus(stepKey);
  };

  const confirmChange = (): void => {
    if (!pendingStatus) return;
    const target = pendingStatus;
    setPendingStatus(null);

    startTransition(async () => {
      const result = await updateOrderStatus(orderId, target);
      if (result.success) toast.success(result.message, { duration: 2000 });
      else toast.error(result.message, { duration: 2500 });
    });
  };

  const pendingStepLabel = STEPS.find((s) => s.key === pendingStatus)?.label;
  const isGoingBackward =
    pendingStatus &&
    STEPS.findIndex((s) => s.key === pendingStatus) < currentIndex;

  return (
    <div className="w-full">
      <div className="flex w-full items-start sm:items-center" dir="rtl">
        {STEPS.map((step, index) => {
          const isDone = index < currentIndex && !isCancelled;
          const isCurrent = index === currentIndex && !isCancelled;
          const Icon = step.icon;
          const stepDate = getDateForStep(step.key, index);

          return (
            <div
              key={step.key}
              className="flex min-w-0 flex-1 items-start sm:items-center last:flex-none"
            >
              <Button
                type="button"
                disabled={isCancelled || isPending}
                onClick={() => handleSelect(step.key)}
                variant="ghost"
                aria-current={isCurrent ? "step" : undefined}
                className="group h-auto min-h-11 min-w-0 flex-col gap-1.5 p-0 hover:bg-transparent dark:hover:bg-transparent aria-expanded:bg-transparent aria-expanded:text-foreground dark:aria-expanded:bg-transparent disabled:cursor-not-allowed sm:min-w-20 sm:gap-2"
              >
                <div
                  className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full border-2 transition-all sm:h-10 sm:w-10
                    ${
                      isCurrent
                        ? "border-primary bg-primary text-primary-foreground shadow-sm"
                        : isDone
                          ? "border-success bg-success text-success-foreground"
                          : "border-border bg-muted text-muted-foreground"
                    }
                    ${!isCancelled && !isPending ? "cursor-pointer group-hover:scale-105 group-hover:border-primary" : ""}
                  `}
                >
                  {isPending && pendingStatus === step.key ? (
                    <Loader2 size={16} className="animate-spin sm:h-4.5 sm:w-4.5" />
                  ) : (
                    <Icon size={16} className="sm:h-4.5 sm:w-4.5" />
                  )}
                </div>
                <p
                  className={`px-0.5 text-center text-[10px] font-bold leading-tight sm:whitespace-nowrap sm:text-xs ${
                    isCurrent
                      ? "text-primary"
                      : isDone
                        ? "text-success"
                        : "text-muted-foreground"
                  }`}
                >
                  {step.label}
                </p>
                {stepDate && (
                  <p className="-mt-0.5 text-center text-[9px] leading-tight text-muted-foreground sm:-mt-1 sm:whitespace-nowrap sm:text-[10px]">
                    {e2p(new Date(stepDate).toLocaleDateString("fa-IR"))}
                  </p>
                )}
              </Button>

              {index < STEPS.length - 1 && (
                <div
                  className={`mx-0.5 mt-4 h-1 min-w-1 flex-1 rounded-full transition-all sm:mx-1 sm:mt-0 ${
                    index < currentIndex && !isCancelled
                      ? "bg-success"
                      : "bg-border"
                  }`}
                />
              )}
            </div>
          );
        })}
      </div>

      {isCancelled && (
        <p className="mt-3 flex items-center gap-1 text-xs text-destructive">
          <X size={14} />
          این سفارش لغو شده و تغییر وضعیت برای آن ممکن نیست
        </p>
      )}

      {/* مودال تایید */}
      {pendingStatus && (
        <Dialog
          open
          onOpenChange={(open) => {
            if (!open && !isPending) setPendingStatus(null);
          }}
        >
          <DialogContent
            showCloseButton={!isPending}
            className="gap-0 sm:max-w-sm"
          >
            <DialogHeader className="mb-4 flex-row items-center gap-3">
              <div
                className={`flex size-10 shrink-0 items-center justify-center rounded-xl ${
                  isGoingBackward
                    ? "bg-warning/15 text-warning"
                    : "bg-info/15 text-info"
                }`}
              >
                <AlertTriangle size={20} />
              </div>
              <DialogTitle className="text-base font-bold text-foreground">
                تغییر وضعیت سفارش
              </DialogTitle>
            </DialogHeader>

            <p className="mb-6 text-sm leading-relaxed text-muted-foreground">
              وضعیت سفارش به{" "}
              <span className="font-bold text-foreground">
                «{pendingStepLabel}»
              </span>{" "}
              تغییر خواهد کرد.
              {isGoingBackward && (
                <span className="mt-2 block text-xs text-warning">
                  توجه: این تغییر به عقب است و مراحل بعدی از تاریخچه حذف
                  می‌شوند.
                </span>
              )}
            </p>

            <DialogFooter className="flex-row gap-3">
              <Button
                type="button"
                onClick={confirmChange}
                disabled={isPending}
                className="min-h-11 flex-1 font-bold"
              >
                تایید تغییر
              </Button>
              <Button
                type="button"
                onClick={() => setPendingStatus(null)}
                disabled={isPending}
                variant="outline"
                className="min-h-11 flex-1 font-bold"
              >
                انصراف
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      )}
    </div>
  );
}
