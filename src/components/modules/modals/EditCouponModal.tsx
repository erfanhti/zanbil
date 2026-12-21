"use client";

import InputError from "@/components/elements/InputError";
import { p2e } from "@/utils/replaceNumbers";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useActionState, useEffect, useState } from "react";
import DatePicker from "react-multi-date-picker";
import persian from "react-date-object/calendars/persian";
import gregorian from "react-date-object/calendars/gregorian";
import persian_fa from "react-date-object/locales/persian_fa";
import transition from "react-element-popper/animations/transition";
import { Loader2 } from "lucide-react";
import { type CouponActionState, editCoupon } from "@/actions/couponActions";
import type { ICoupon } from "@/models/Coupon";
import { useActionToast } from "@/hooks/useActionToast";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

interface EditCouponModalProps {
  coupons: ICoupon[];
}

const initialState: CouponActionState = { success: false, message: "", actionId: null };

function EditCouponModal({ coupons }: EditCouponModalProps) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  const [date, setDate] = useState("");
  const [couponType, setCouponType] = useState<"percentage" | "free_shipping">(
    "percentage",
  );

  const [state, formAction, isPending] = useActionState<
    CouponActionState,
    FormData
  >(editCoupon, initialState);

  const couponId = searchParams.get("couponId");

  const coupon = coupons?.find((i) => i._id === couponId);

  useActionToast(state, 1500);

  useEffect(() => {
    if (coupon) setCouponType(coupon.type ?? "percentage");
  }, [coupon]);

  useEffect(() => {
    if (state.success === true && state.message) {
      closeModal();
    }
  }, [state]);

  const closeModal = () => {
    const params = new URLSearchParams(searchParams);
    params.delete("couponId");
    router.replace(`${pathname}?${params.toString()}`, { scroll: false });
  };

  if (!couponId) return null;

  return (
    <Dialog
      open
      onOpenChange={(open) => {
        if (!open && !isPending) closeModal();
      }}
    >
      <DialogContent className="max-h-[calc(100dvh-2rem)] gap-0 overflow-y-auto rounded-lg border-border p-5 sm:max-w-md sm:p-8">
        <div className="mb-6 flex items-center gap-3">
          <span className="h-7 w-2 rounded-full bg-brand-accent" />
          <DialogTitle className="text-xl font-bold text-foreground">
            ویرایش اطلاعات کد تخفیف
          </DialogTitle>
        </div>
        <form action={formAction} className="flex flex-col gap-4">
          <div className="flex flex-col gap-2">
            <Label htmlFor="coupon-code" className="text-muted-foreground">
              کد تخفیف
            </Label>
            <Input
              type="text"
              name="code"
              id="coupon-code"
              defaultValue={coupon?.code}
              placeholder="مثلاً: SUMMER20"
              className="min-h-11 w-full"
            />
            <InputError error={state?.errors?.code} />
          </div>

          <div className="flex flex-col gap-2">
            <Label htmlFor="coupon-type" className="text-muted-foreground">
              نوع کد تخفیف
            </Label>
            <Select
              name="type"
              value={couponType}
              onValueChange={(value) =>
                setCouponType(value as "percentage" | "free_shipping")
              }
            >
              <SelectTrigger id="coupon-type" className="min-h-11 w-full">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="percentage">تخفیف درصدی</SelectItem>
                <SelectItem value="free_shipping">ارسال رایگان</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="flex flex-col gap-2">
            <Label htmlFor="coupon-percent" className="text-muted-foreground">
              درصد تخفیف
            </Label>
            <Input
              type="number"
              name="percent"
              id="coupon-percent"
              defaultValue={coupon?.percent}
              min="1"
              max="100"
              disabled={couponType === "free_shipping"}
              placeholder="مثلاً: 20"
              className="min-h-11 w-full"
            />
            <InputError error={state?.errors?.percent} />
          </div>

          <div className="flex flex-col gap-2">
            <Label htmlFor="coupon-max-use" className="text-muted-foreground">
              حداکثر استفاده (اختیاری)
            </Label>
            <Input
              type="number"
              name="maxUse"
              id="coupon-max-use"
              defaultValue={coupon?.maxUse ?? undefined}
              min="1"
              placeholder="بدون محدودیت"
              className="min-h-11 w-full"
            />
            <InputError error={state?.errors?.maxUse} />
          </div>

          <div className="flex flex-col gap-2">
            <Label className="text-muted-foreground">
              تاریخ انقضا (اختیاری)
            </Label>

            <DatePicker
              calendar={persian}
              locale={persian_fa}
              inputClass="h-11 w-full rounded-md border border-input bg-background px-3 py-2 text-sm shadow-xs"
              containerClassName="w-full"
              animations={[transition()]}
              onChange={(date) => {
                setDate(
                  p2e(date?.convert(gregorian).format("MM/DD/YYYY")) ?? "",
                );
              }}
            />
            <input type="hidden" name="expiresAt" value={date} />
            <input type="hidden" name="id" value={couponId} />
          </div>

          <DialogFooter className="mt-2 flex-row">
            <Button
              type="submit"
              disabled={isPending}
              className="min-h-11 flex-1 gap-2 font-bold"
            >
              {isPending ? (
                <>
                  <Loader2 size={16} className="animate-spin" />
                  در حال لغو...
                </>
              ) : (
                "ویرایش کد تخفیف "
              )}
            </Button>
            <Button
              onClick={closeModal}
              type="button"
              disabled={isPending}
              variant="outline"
              className="min-h-11 flex-1 rounded-xl font-bold active:scale-95"
            >
              انصراف
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}

export default EditCouponModal;
