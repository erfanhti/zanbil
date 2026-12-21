import { cancelOrder } from "@/actions/orderActions";
import { AlertTriangle, Loader2 } from "lucide-react";
import { useState, useTransition } from "react";
import toast from "react-hot-toast";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogTitle,
} from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Textarea } from "@/components/ui/textarea";

interface CancelOrderModalProps {
  orderId: string;
  orderNumber: string;
  onClose: () => void;
  onSuccess: () => void;
  accessLevel: "ADMIN" | "USER";
}

interface CancelReason {
  value: string;
  label: string;
}

const adminReasons: CancelReason[] = [
  { value: "customer_request", label: "درخواست مشتری" },
  { value: "out_of_stock", label: "عدم موجودی کالا" },
  { value: "payment_issue", label: "مشکل در پرداخت" },
  { value: "shipping_issue", label: "مشکل در ارسال" },
  { value: "other", label: "سایر" },
];
const customerReasons: CancelReason[] = [
  { value: "price_too_high", label: "قیمت بالا" },
  { value: "delivery_too_long", label: "مدت زیاد ارسال" },
  { value: "no_longer_needed", label: "عدم احتیاج به محصول" },
  { value: "shipping_cost_too_high", label: "هزینه بالای ارسال و بسته‌بندی" },
  { value: "other", label: "سایر" },
];

export default function CancelOrderModal({
  orderId,
  orderNumber,
  onClose,
  onSuccess,
  accessLevel,
}: CancelOrderModalProps) {
  const [cancelReason, setCancelReason] = useState<string>("");
  const [description, setDescription] = useState<string>("");
  const [isPending, startTransition] = useTransition();

  const handleConfirm = () => {
    if (!cancelReason.trim()) {
      toast.error("لطفاً دلیل لغو را وارد کنید");
      return;
    }

    startTransition(async () => {
      const result = await cancelOrder(orderId, cancelReason, description);
      if (result.success === true && result.message) {
        toast.success(result.message, { duration: 2000 });
        onSuccess();
      } else if (result.success === false && result.message) {
        toast.error(result.message, { duration: 5000 });
      }
    });
  };

  return (
    <Dialog
      open
      onOpenChange={(open) => {
        if (!open && !isPending) onClose();
      }}
    >
      <DialogContent className="max-h-[calc(100dvh-2rem)] gap-0 overflow-y-auto p-5 sm:max-w-md sm:p-6">
        <div className="mb-5 flex items-start gap-3 pe-10">
          <div className="flex items-center gap-3">
            <div className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-destructive/10">
              <AlertTriangle size={20} className="text-destructive" />
            </div>
            <div>
              <DialogTitle className="text-base font-bold">لغو سفارش</DialogTitle>
              <p className="mt-0.5 font-mono text-xs text-muted-foreground">
                {orderNumber}
              </p>
            </div>
          </div>
        </div>

        <div className="mb-5 rounded-lg border border-destructive/30 bg-destructive/10 p-3">
          <p className="text-sm leading-relaxed text-foreground">
            با لغو این سفارش، موجودی محصولات به انبار بازمی‌گردد. این عملیات
            قابل بازگشت نیست.
          </p>
        </div>

        {/* Reason textarea */}
        <div className="space-y-6">
          <fieldset>
            <legend className="mb-3 text-sm font-medium">
              دلیل لغو سفارش{" "}
              {cancelReason !== "other" && (
                <span className="text-red-500"> *</span>
              )}
            </legend>

            <RadioGroup
              value={cancelReason}
              onValueChange={setCancelReason}
              disabled={isPending}
              className="flex flex-col gap-2"
            >
              {(accessLevel === "ADMIN" ? adminReasons : customerReasons).map(
                (item) => {
                  const id = `cancel-reason-${item.value}`;
                  return (
                  <Label
                    key={item.value}
                    htmlFor={id}
                    className={`flex cursor-pointer items-center gap-3 rounded-lg border p-4 transition-colors ${
                      cancelReason === item.value
                        ? "border-primary bg-primary/5"
                        : "border-border bg-card"
                    } ${isPending ? "opacity-60 cursor-not-allowed" : ""}`}
                  >
                    <RadioGroupItem
                      id={id}
                      value={item.value}
                    />
                    <span>{item.label}</span>
                  </Label>
                  );
                },
              )}
            </RadioGroup>
          </fieldset>

          <div>
            <Label className="mb-2 block text-sm font-medium">
              توضیحات تکمیلی
              {cancelReason === "other" && (
                <span className="text-red-500"> *</span>
              )}
            </Label>

            <Textarea
              rows={4}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              disabled={isPending}
              required={cancelReason === "other"}
              placeholder="در صورت نیاز توضیحات بیشتری وارد کنید..."
              className="min-h-24 resize-none focus-visible:ring-destructive/20"
            />
          </div>
        </div>

        {/* Buttons */}
        <DialogFooter className="mt-5 flex-row gap-3">
          <Button
            type="button"
            onClick={handleConfirm}
            disabled={isPending || !cancelReason.trim()}
            variant="destructive"
            className="min-h-11 flex-1 gap-2 font-bold"
          >
            {isPending ? (
              <>
                <Loader2 size={16} className="animate-spin" />
                در حال لغو...
              </>
            ) : (
              "تأیید و لغو سفارش"
            )}
          </Button>
          <Button
            type="button"
            onClick={onClose}
            disabled={isPending}
            variant="outline"
            className="min-h-11 flex-1 font-bold"
          >
            انصراف
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
