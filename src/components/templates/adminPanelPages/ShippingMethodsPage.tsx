"use client";

import EditShippingMethodModal from "@/components/modules/modals/EditShippingMethodModal";
import InputError from "@/components/elements/InputError";
import ConfirmModal from "@/components/modules/modals/ConfirmModal";
import DeleteButton from "@/components/elements/DeleteButton";
import { useActionState } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { e2p, sp } from "@/utils/replaceNumbers";
import { SquarePen } from "lucide-react";
import {
  createShippingMethod,
  type ShippingMethodActionState,
} from "@/actions/ShippingMethodActions";
import type { IShippingMethod } from "@/models/ShippingMethod";
import { useActionToast } from "@/hooks/useActionToast";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

interface ShippingMethodsPageProps {
  shippingMethods: IShippingMethod[];
}

const SHIPPING_TIME_OPTIONS = [
  "۱ تا ۲ روز کاری",
  "۲ تا ۳ روز کاری",
  "۳ تا ۴ روز کاری",
  "۴ تا ۵ روز کاری",
] as const;

const initialState: ShippingMethodActionState = {
  message: "",
  success: false,
  errors: {},
  actionId: null,
};

export default function ShippingMethodsPage({
  shippingMethods: initialShippingMethods,
}: ShippingMethodsPageProps) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  const [state, formAction, isPending] = useActionState<
    ShippingMethodActionState,
    FormData
  >(createShippingMethod, initialState);

  const methodId = searchParams.get("methodId");

  useActionToast(state);

  const deleteShippingMethodHandler = (id: string) => {
    const params = new URLSearchParams(window.location.search);
    params.set("deleteId", id);

    router.replace(`${pathname}?${params.toString()}`, {
      scroll: false,
    });
  };

  const editMethodHandler = (id: string) => {
    const params = new URLSearchParams(window.location.search);
    params.set("methodId", id);
    router.replace(`${pathname}?${params.toString()}`, {
      scroll: false,
    });
  };

  return (
    <div className="flex flex-col gap-6 lg:flex-row lg:gap-8">
      {/* فرم ایجاد */}
      <section className="w-full lg:w-1/3">
        <Card className="gap-0 border-border p-4 shadow-sm sm:p-6">
          <CardHeader className="mb-6 grid-cols-[auto_1fr] items-center gap-2 p-0">
            <span className="h-7 w-2 rounded-full bg-brand-accent" />
            <CardTitle className="text-lg font-bold text-foreground">
              ایجاد روش ارسال جدید
            </CardTitle>
          </CardHeader>

          <form action={formAction} className="flex flex-col gap-4">
            <div className="flex flex-col gap-2">
              <Label htmlFor="shipping-value" className="text-muted-foreground">
                کلید منحصربفرد (به زبان انگلیسی بدون فاصله)
              </Label>

              <Input
                type="text"
                name="value"
                id="shipping-value"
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

              <Select name="time" defaultValue="" required>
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
            </div>

            <Button
              type="submit"
              disabled={isPending}
              className="mt-2 min-h-11 w-full font-bold"
            >
              {isPending ? "در حال ذخیره..." : "ثبت روش ارسال"}
            </Button>
          </form>
        </Card>
      </section>

      {/* لیست */}
      <section className="w-full lg:w-2/3">
        <Card className="gap-0 overflow-hidden border-border p-0 shadow-sm">
          <CardHeader className="border-b border-border bg-muted/30 p-4 sm:p-6">
            <CardTitle className="mb-2 flex items-center gap-2 text-lg font-bold text-foreground">
              <span className="h-7 w-2 rounded-full bg-brand-accent" />
              لیست روش‌های ارسال
            </CardTitle>

            <CardDescription className="text-xs text-muted-foreground">
              مدیریت روش‌های ارسال فروشگاه
            </CardDescription>
          </CardHeader>

          <CardContent className="gap-0 divide-y divide-border p-0">
            {initialShippingMethods?.length === 0 ? (
              <div className="p-10 text-center" role="status">
                <p className="text-muted-foreground">
                  هنوز هیچ روش ارسالی ثبت نشده است!
                </p>
              </div>
            ) : (
              initialShippingMethods.map((method, index) => (
                <div
                  key={method._id}
                  className="flex items-center justify-between gap-3 p-3 transition-colors hover:bg-muted/60 sm:p-4"
                >
                  <div className="flex items-center gap-3">
                    <Badge variant="secondary" className="size-8 rounded-lg p-0 text-sm font-bold">
                      {e2p(index + 1)}
                    </Badge>

                    <div>
                      <p className="font-medium text-foreground">
                        {method.label}
                      </p>

                      <div className="mt-2 flex flex-wrap items-center gap-2 text-xs">
                        <Badge variant="outline" className="rounded-md font-mono">
                          {method.value}
                        </Badge>

                        <Badge variant="muted">
                          {sp(method.price)} تومان
                        </Badge>

                        <Badge variant="muted">
                          {e2p(method.time)}
                        </Badge>
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center justify-center gap-2 [&_button]:cursor-pointer">
                    <Button
                      type="button"
                      onClick={() => editMethodHandler(method._id)}
                      variant="ghost"
                      size="icon-sm"
                      className="size-8 text-primary"
                      title="ویرایش"
                      aria-label="ویرایش روش ارسال"
                    >
                      <SquarePen size={22} />
                    </Button>

                    <DeleteButton
                      onClick={() => deleteShippingMethodHandler(method._id)}
                    />
                  </div>
                </div>
              ))
            )}
          </CardContent>
        </Card>
      </section>

      <ConfirmModal actionType="shippingMethod" />

      {methodId && (
        <EditShippingMethodModal
          methods={initialShippingMethods}
          key={searchParams.get("methodId")}
        />
      )}
    </div>
  );
}
