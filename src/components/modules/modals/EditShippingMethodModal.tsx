"use client";

import InputError from "@/components/elements/InputError";
import { e2p, sp } from "@/utils/replaceNumbers";
import { Loader2 } from "lucide-react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useActionState, useEffect, useState } from "react";
import type { IShippingMethod } from "@/models/ShippingMethod";
import {
  type ShippingMethodActionState,
  editShippingMethod,
} from "@/actions/ShippingMethodActions";
import { useActionToast } from "@/hooks/useActionToast";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

interface EditShippingMethodModalProps {
  methods: IShippingMethod[];
}

const SHIPPING_TIME_OPTIONS = [
  "۱ تا ۲ روز کاری",
  "۲ تا ۳ روز کاری",
  "۳ تا ۴ روز کاری",
  "۴ تا ۵ روز کاری",
] as const;

const initialState: ShippingMethodActionState = { success: false, message: "", actionId: null };

function EditShippingMethodModal({ methods }: EditShippingMethodModalProps) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  const [state, formAction, isPending] = useActionState<
    ShippingMethodActionState,
    FormData
  >(editShippingMethod, initialState);

  const methodId = searchParams.get("methodId");

  const method = methods?.find((i) => i._id === methodId);

  useActionToast(state, 1500);

  useEffect(() => {
    if (state.success === true && state.message) {
      closeModal();
    }
  }, [state]);

  const closeModal = () => {
    const params = new URLSearchParams(searchParams);
    params.delete("methodId");
    router.replace(`${pathname}?${params.toString()}`, { scroll: false });
  };

  if (!methodId) return null;

  return (
    <Dialog
      open
      onOpenChange={(open) => {
        if (!open && !isPending) closeModal();
      }}
    >
      <DialogContent className="max-h-[calc(100dvh-2rem)] gap-0 overflow-y-auto rounded-lg border-border p-5 sm:max-w-md sm:p-8">
        <DialogHeader className="mb-6 flex-row items-center gap-3">
          <span className="h-7 w-2 rounded-full bg-brand-accent" />
          <DialogTitle className="text-xl font-bold text-foreground">
            ویرایش اطلاعات روش ارسال
          </DialogTitle>
        </DialogHeader>
        <form action={formAction} className="flex flex-col gap-4">
          <div className="flex flex-col gap-2">
            <Label htmlFor="shipping-value" className="text-muted-foreground">
              کلید منحصربفرد (به زبان انگلسی بدون فاصله)
            </Label>

            <Input
              type="text"
              name="value"
              id="shipping-value"
              defaultValue={method?.value}
              placeholder="مثلا : express"
              className="min-h-11 w-full"
            />

            <InputError error={state?.errors?.value} />
          </div>

          <div className="flex flex-col gap-2">
            <Label htmlFor="shipping-label" className="text-muted-foreground">
              عنوان نمایشی
            </Label>

            <Input
              type="text"
              name="label"
              id="shipping-label"
              defaultValue={method?.label}
              placeholder="مثلا : ارسال سریع"
              className="min-h-11 w-full"
            />

            <InputError error={state?.errors?.label} />
          </div>

          <div className="flex flex-col gap-2">
            <Label htmlFor="shipping-price" className="text-muted-foreground">
              هزینه ارسال ( تومان )
            </Label>

            <Input
              type="number"
              name="price"
              id="shipping-price"
              defaultValue={method?.price}
              min="0"
              placeholder={e2p(`مثلا ${sp(200000)} تومان`)}
              className="min-h-11 w-full"
            />

            <InputError error={state?.errors?.price} />
          </div>

          <div className="flex flex-col gap-2">
            <Label htmlFor="shipping-time" className="text-muted-foreground">
              زمان ارسال
            </Label>

            <Select name="time" defaultValue={method?.time ?? ""} required>
              <SelectTrigger id="shipping-time" className="min-h-11 w-full">
                <SelectValue placeholder="انتخاب زمان ارسال" />
              </SelectTrigger>
              <SelectContent>
                {SHIPPING_TIME_OPTIONS.map((time) => (
                  <SelectItem key={time} value={time}>
                    {time}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>

            <InputError error={state?.errors?.time} />

            <input type="hidden" name="id" value={methodId} />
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
                "ویرایش روش ارسال"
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

export default EditShippingMethodModal;
