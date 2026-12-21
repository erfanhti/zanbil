"use client";

import {
  type CouponActionState,
  createCoupon,
  toggleCouponStatus,
} from "@/actions/couponActions";
import { useActionState, useState } from "react";
import { e2p, p2e } from "@/utils/replaceNumbers";
import toast from "react-hot-toast";
import InputError from "@/components/elements/InputError";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import DeleteButton from "@/components/elements/DeleteButton";
import ConfirmModal from "@/components/modules/modals/ConfirmModal";
import DatePicker from "react-multi-date-picker";
import persian from "react-date-object/calendars/persian";
import gregorian from "react-date-object/calendars/gregorian";
import persian_fa from "react-date-object/locales/persian_fa";
import transition from "react-element-popper/animations/transition";
import Pagination from "@/components/modules/Pagination";
import EditCouponModal from "@/components/modules/modals/EditCouponModal";
import { Power, SquarePen } from "lucide-react";
import type { ICoupon } from "@/models/Coupon";
import { useActionToast } from "@/hooks/useActionToast";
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
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

interface CouponsPageProps {
  coupons: ICoupon[];
  currentPage: number;
  totalPages: number;
  totalCoupons: number;
}

const initialState: CouponActionState = {
  success: false,
  message: "",
  errors: {},
  actionId: null,
};

export default function CouponsPage({
  coupons: initialCoupons,
  totalPages = 1,
  currentPage = 1,
  totalCoupons = 0,
}: CouponsPageProps) {
  const [date, setDate] = useState("");
  const [couponType, setCouponType] = useState<"percentage" | "free_shipping">(
    "percentage",
  );
  const [state, formAction, isPending] = useActionState<
    CouponActionState,
    FormData
  >(createCoupon, initialState);
  const [isToggling, setIsToggling] = useState<string | null>(null);

  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  useActionToast(state);

  const deleteCouponHandler = (id: string) => {
    const params = new URLSearchParams(window.location.search);
    params.set("deleteId", id);
    router.replace(`${pathname}?${params.toString()}`, {
      scroll: false,
    });
  };

  const editCouponHandler = (id: string) => {
    const params = new URLSearchParams(window.location.search);
    params.set("couponId", id);
    router.replace(`${pathname}?${params.toString()}`, {
      scroll: false,
    });
  };

  const toggleCouponHandler = async (coupon: ICoupon) => {
    setIsToggling(coupon._id);
    const result = await toggleCouponStatus(coupon._id, !coupon.isActive);
    setIsToggling(null);
    if (result.success) {
      toast.success(result.message);
      router.refresh();
    } else {
      toast.error(result.message);
    }
  };

  const isExpired = (c: ICoupon) =>
    c.expiresAt && new Date(c.expiresAt) < new Date();
  const isExhausted = (c: ICoupon) => c.maxUse && c.used >= c.maxUse;
  const isValid = (c: ICoupon) =>
    c.isActive && !isExpired(c) && !isExhausted(c);

  return (
    <div className="flex flex-col gap-6 lg:flex-row lg:gap-8">
      {/* فرم ساخت کوپن */}
      <section className="w-full lg:w-1/3">
        <Card className="gap-0 border-border p-4 shadow-sm sm:p-6">
          <CardHeader className="mb-6 grid-cols-[auto_1fr] items-center gap-2 p-0">
            <span className="h-7 w-2 rounded-full bg-brand-accent" />
            <CardTitle className="text-lg font-bold text-foreground">
              ایجاد کد تخفیف جدید
            </CardTitle>
          </CardHeader>
          <form action={formAction} className="flex flex-col gap-4">
            <div className="flex flex-col gap-2">
              <Label htmlFor="code" className="text-muted-foreground">
                کد تخفیف
              </Label>
              <Input
                type="text"
                name="code"
                id="code"
                placeholder="مثلاً: SUMMER20"
                className="min-h-11 w-full"
              />
              <InputError error={state?.errors?.code} />
            </div>

            <div className="flex flex-col gap-2">
              <Label htmlFor="type" className="text-muted-foreground">
                نوع کد تخفیف
              </Label>
              <Select
                name="type"
                value={couponType}
                onValueChange={(value) =>
                  setCouponType(value as "percentage" | "free_shipping")
                }
              >
                <SelectTrigger id="type" className="min-h-11 w-full">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="percentage">تخفیف درصدی</SelectItem>
                  <SelectItem value="free_shipping">ارسال رایگان</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="flex flex-col gap-2">
              <Label htmlFor="percent" className="text-muted-foreground">
                درصد تخفیف
              </Label>
              <Input
                type="number"
                name="percent"
                id="percent"
                min="1"
                max="100"
                disabled={couponType === "free_shipping"}
                placeholder="مثلاً: 20"
                className="min-h-11 w-full"
              />
              <InputError error={state?.errors?.percent} />
            </div>

            <div className="flex flex-col gap-2">
              <Label htmlFor="maxUse" className="text-muted-foreground">
                حداکثر استفاده (اختیاری)
              </Label>
              <Input
                type="number"
                name="maxUse"
                id="maxUse"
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
            </div>

            <Button
              type="submit"
              disabled={isPending}
              className="mt-2 min-h-11 w-full font-bold"
            >
              {isPending ? (
                <>
                  <span>در حال ذخیره‌سازی</span>
                  <span className="w-5 h-5 border-3 border-white/30 border-t-white rounded-full animate-spin mr-2"></span>
                </>
              ) : (
                "ثبت کد تخفیف"
              )}
            </Button>
          </form>
        </Card>
      </section>

      {/* لیست کوپن‌ها */}
      <section className="w-full lg:w-2/3">
        <Card className="gap-0 overflow-hidden border-border p-0 shadow-sm">
          <CardHeader className="grid-cols-[1fr_auto] items-center border-b border-border bg-muted/30 p-4 sm:p-6">
            <div>
              <CardTitle className="mb-2 flex items-center gap-2 text-lg font-bold text-foreground">
                <span className="h-7 w-2 rounded-full bg-brand-accent" />
                لیست کدهای تخفیف
              </CardTitle>

              <CardDescription className="text-xs text-muted-foreground">
                مدیریت و حذف کدهای تخفیف موجود
              </CardDescription>
            </div>
            <Badge variant="secondary" className="text-sm font-normal">
              تعداد کل : {e2p(totalCoupons)}
            </Badge>
          </CardHeader>

          <CardContent className="gap-0 divide-y divide-border p-0">
            {initialCoupons?.length < 1 ? (
              <div className="p-10 text-center" role="status">
                <p className="text-muted-foreground">
                  هنوز هیچ کد تخفیفی ایجاد نشده است!
                </p>
              </div>
            ) : (
              initialCoupons?.map((coupon, index) => (
                <div
                  key={coupon._id}
                  className="group flex items-center justify-between gap-3 p-3 transition-colors hover:bg-muted/60 sm:p-4"
                >
                  <div className="flex items-center gap-3">
                    <Badge variant="secondary" className="size-8 rounded-lg p-0 text-sm font-bold">
                      {e2p(index + 1)}
                    </Badge>
                    <div>
                      <div className="flex items-center gap-2">
                        <p className="font-mono font-bold tracking-wider text-foreground">
                          {coupon.code}
                        </p>
                        <Badge variant={isValid(coupon) ? "success" : "destructive"} className="text-xs px-2 py-0.5 rounded-full font-medium">
                          {isValid(coupon)
                            ? "فعال"
                            : isExpired(coupon)
                              ? "منقضی"
                              : "تمام‌شده"}
                        </Badge>
                      </div>
                      <p className="mt-1 text-xs text-muted-foreground">
                        {coupon.type === "free_shipping"
                          ? "ارسال رایگان"
                          : `${e2p(coupon.percent)}٪ تخفیف`}
                        {coupon.maxUse
                          ? ` · حداکثر ${e2p(coupon.maxUse)} بار`
                          : ""}
                        {" · "}استفاده شده: {e2p(coupon.used)} بار
                        {coupon.expiresAt
                          ? ` · انقضا: ${new Date(coupon.expiresAt).toLocaleDateString("fa-IR")}`
                          : ""}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center justify-center gap-2 [&_button]:cursor-pointer">
                    <Button
                      type="button"
                      onClick={() => toggleCouponHandler(coupon)}
                      disabled={isToggling === coupon._id}
                      variant="ghost"
                      size="icon-sm"
                      className={`size-8 rounded-lg transition-colors disabled:opacity-50 ${coupon.isActive ? "text-success hover:bg-success/10" : "text-warning hover:bg-warning/10"}`}
                      title={coupon.isActive ? "غیرفعال کردن" : "فعال کردن"}
                      aria-label={coupon.isActive ? "غیرفعال کردن کوپن" : "فعال کردن کوپن"}
                    >
                      <Power size={21} />
                    </Button>
                    <Button
                      type="button"
                      onClick={() => editCouponHandler(coupon._id)}
                      variant="ghost"
                      size="icon-sm"
                      className="size-8 text-primary"
                      title="ویرایش"
                      aria-label="ویرایش کوپن"
                    >
                      <SquarePen size={22} />
                    </Button>
                    <DeleteButton
                      onClick={() => deleteCouponHandler(coupon._id)}
                    />
                  </div>
                </div>
              ))
            )}
          </CardContent>
        </Card>
        {totalPages > 1 && (
          <Pagination totalPages={totalPages} currentPage={currentPage} />
        )}
      </section>

      <ConfirmModal actionType="coupon" />

      <EditCouponModal
        coupons={initialCoupons}
        key={searchParams.get("couponId")}
      />
    </div>
  );
}
