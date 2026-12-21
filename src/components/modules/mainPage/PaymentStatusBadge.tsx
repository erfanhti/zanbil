import { CreditCard } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";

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
    label: "پرداخت موفق",
    variant: "success",
  },
  failed: {
    label: "پرداخت ناموفق",
    variant: "destructive",
  },
  refunded: {
    label: "وجه بازگردانده شد",
    variant: "secondary",
  },
  needs_review: {
    label: "نیازمند بررسی",
    variant: "warning",
  },
} as const;

type PaymentStatus = keyof typeof PAYMENT_STATUS_MAP;

interface PaymentStatusBadgeProps {
  status?: PaymentStatus;
  paymentMethod?: "card" | "wallet";
  compact?: boolean;
}

export default function PaymentStatusBadge({
  status = "pending",
  paymentMethod,
  compact = false,
}: PaymentStatusBadgeProps) {
  const paymentStatus =
    PAYMENT_STATUS_MAP[status] ?? PAYMENT_STATUS_MAP.pending;

  return (
    <Card
      className={`flex-row items-center justify-between gap-3 border-border ${compact ? "p-3" : "p-4"}`}
    >
      <div className="flex items-center gap-2 text-sm font-bold text-muted-foreground">
        <CreditCard className="size-4 text-primary" />
        <span>وضعیت پرداخت</span>
        {!compact && paymentMethod && (
          <span className="text-xs font-normal text-muted-foreground">
            ({paymentMethod === "wallet" ? "کیف پول" : "درگاه بانکی"})
          </span>
        )}
      </div>
      <Badge variant={paymentStatus.variant}>
        {paymentStatus.label}
      </Badge>
    </Card>
  );
}
