"use client";

import { useState, useEffect, useActionState, useTransition } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { e2p, sp } from "@/utils/replaceNumbers";
import { createOrder, type CreateOrderResult } from "@/actions/orderActions";
import { validateCoupon } from "@/actions/couponActions";
import toast from "react-hot-toast";
import { useActionToast } from "@/hooks/useActionToast";
import { getProductPricing } from "@/utils/productPricing";
import DiscountCountdown from "@/components/modules/mainPage/DiscountCountdown";
import {
  MapPin,
  Truck,
  CreditCard,
  ClipboardList,
  Star,
  Plus,
  Wallet as WalletIcon,
} from "lucide-react";
import type { IShippingMethod } from "@/models/ShippingMethod";
import type { IShippingAddress } from "@/models/Order";
import type { IProduct } from "@/models/Product";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Textarea } from "@/components/ui/textarea";

interface CheckoutCartItem {
  _id: string;
  productId:
    | (Omit<IProduct, "discountEndsAt"> & {
        discountEndsAt?: Date | string | null;
      })
    | null;
  quantity: number;
}

interface CheckoutCart {
  _id: string;
  userId: string;
  items: CheckoutCartItem[];
}

interface CheckoutUser {
  addresses: IShippingAddress[];
}

interface Discount {
  type: "percentage" | "free_shipping";
  percent: number;
  code: string;
}

type PaymentMethod = "card" | "wallet";

interface CheckoutPageProps {
  cartData: CheckoutCart;
  userData: CheckoutUser | null;
  shippingMethods: IShippingMethod[];
  walletBalance: number;
  hasFailedPayment: boolean;
}

const initialState: CreateOrderResult = {
  message: "",
  success: false,
  errors: undefined,
  actionId: null,
};

export default function CheckoutPage({
  cartData,
  userData,
  shippingMethods: initialShippingMethods,
  walletBalance,
  hasFailedPayment,
}: CheckoutPageProps) {
  const router = useRouter();
  const items = (cartData.items ?? []).filter(
    (item): item is CheckoutCartItem & { productId: NonNullable<CheckoutCartItem["productId"]> } =>
      item.productId !== null,
  );
  const [pricingNow, setPricingNow] = useState(Date.now());

  useEffect(() => {
    const endTimes = items
      .map((item) => item.productId.discountEndsAt)
      .filter((value): value is Date | string => Boolean(value))
      .map((value) => new Date(value).getTime())
      .filter((end) => end > Date.now());
    if (endTimes.length === 0) return;
    const timer = window.setTimeout(
      () => setPricingNow(Date.now()),
      Math.min(...endTimes) - Date.now() + 50,
    );
    return () => window.clearTimeout(timer);
  }, [cartData._id, pricingNow]);
  const initialValue = initialShippingMethods?.[0].value ?? "";

  // States
  const [shippingMethod, setShippingMethod] = useState(initialValue);
  const [selectedAddressId, setSelectedAddressId] = useState("");
  const [couponCode, setCouponCode] = useState("");
  const [discount, setDiscount] = useState<Discount | null>(null);
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>("card");
  const [isRedirecting, setIsRedirecting] = useState(false);
  const [checkoutKey] = useState(() => crypto.randomUUID());

  const [isDiscountPending, startTransition] = useTransition();

  // Actions
  const createOrderWithData = createOrder.bind(null, selectedAddressId);
  const [state, formAction, isPending] = useActionState<
    CreateOrderResult,
    FormData
  >(createOrderWithData, initialState);

  useActionToast(state);

  // Derived States (محاسبات)
  const selectedShippingOption = initialShippingMethods?.find(
    (m) => m.value === shippingMethod,
  );
  const shippingCost =
    discount?.type === "free_shipping" ? 0 : selectedShippingOption?.price || 0;

  const totalItemsCount = items.reduce((acc, item) => acc + item.quantity, 0);
  const totalProductsPrice = items.reduce(
    (total, item) =>
      total +
      getProductPricing(item.productId, pricingNow).finalPrice * item.quantity,
    0,
  );

  const discountAmount =
    discount?.type === "percentage"
      ? Math.round((totalProductsPrice * discount.percent) / 100)
      : 0;

  const finalPayableAmount = totalProductsPrice + shippingCost - discountAmount;

  const canPayWithWallet = walletBalance >= finalPayableAmount;

  const isSubmitting = isPending || isRedirecting;

  // Effects
  useEffect(() => {
    const defaultAddress = userData?.addresses?.find((i) => i.isDefault);
    if (defaultAddress && !selectedAddressId) {
      setSelectedAddressId(defaultAddress._id);
    }
  }, [userData?.addresses, selectedAddressId]);

  useEffect(() => {
    if (state.success === true) {
      setIsRedirecting(true);

      if (state.redirect && state.paymentUrl) {
        window.location.href = state.paymentUrl; // هدایت به درگاه
      } else {
        router.push(`/order/${state.orderId}?orderNum=${state.orderNumber}`); // پرداخت درب منزل
      }
    }
  }, [state, router]);

  // Handlers
  const handleApplyCoupon = () => {
    startTransition(async () => {
      if (!couponCode.trim()) return;
      const result = await validateCoupon(couponCode);
      if (result.valid === true && result.type && result.code) {
        setDiscount({
          type: result.type ?? "percentage",
          percent: result.percent ?? 0,
          code: result.code,
        });
        toast.success(
          result.type === "free_shipping"
            ? "کد ارسال رایگان اعمال شد"
            : `کد تخفیف ${e2p(result.percent ?? 0)}٪ اعمال شد`,
        );
      } else if (result.valid === false && result.message) {
        toast.error(result.message);
        setDiscount(null);
      }
    });
  };

  return (
    <div className="min-h-screen p-4 md:p-4 container mx-auto">
      <div className="max-w-full mx-auto">
        <h1 className="mb-4 text-center text-3xl font-bold text-foreground md:text-4xl">
          تکمیل سفارش
        </h1>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* فرم اصلی ارسال سفارش */}
          <form
            action={formAction}
            id="checkout_form"
            className="lg:col-span-2"
          >
            <input type="hidden" name="checkoutKey" value={checkoutKey} />
            <fieldset
              disabled={isSubmitting}
              className={`${isSubmitting ? "opacity-60 pointer-events-none" : ""} lg:col-span-2 space-y-6`}
            >
              {/* آدرس تحویل */}
              <Card className="gap-0 rounded-lg p-6 text-base text-card-foreground">
                <div className="flex justify-between items-center mb-6">
                  <h2 className="text-2xl font-bold flex items-center gap-2">
                    <MapPin className="size-6 text-primary" /> آدرس تحویل
                  </h2>
                  <Button
                    type="button"
                    onClick={() => router.push("/dashboard/address")}
                    className="min-h-10 gap-2 px-4"
                  >
                    افزودن آدرس جدید
                    <Plus className="w-4 h-4" />
                  </Button>
                </div>

                <RadioGroup
                  name="address"
                  value={selectedAddressId}
                  onValueChange={setSelectedAddressId}
                  disabled={isSubmitting}
                  aria-label="انتخاب آدرس تحویل"
                  className="gap-3"
                >
                  {!userData?.addresses?.length ? (
                    <div className="py-6 text-center font-bold italic text-muted-foreground">
                      <p>هنوز آدرسی ثبت نکرده‌اید</p>
                    </div>
                  ) : (
                    userData.addresses.map((address) => (
                      <div
                        key={address._id}
                        onClick={() => setSelectedAddressId(address._id)}
                        className={`relative flex items-center gap-4 rounded-lg border p-4 transition-colors
                        ${address._id === selectedAddressId ? "border-primary bg-primary/10" : "border-border hover:border-primary/50"}
                        ${isPending ? "opacity-50 cursor-not-allowed" : ""}`}
                      >
                        <RadioGroupItem
                          id={`checkout-address-${address._id}`}
                          value={address._id}
                          aria-label={address.title}
                        />
                        {address.isDefault && (
                          <span className="absolute left-2 top-2 flex items-center gap-1 text-xs text-amber-500 px-2 py-1 rounded-full">
                            پیش‌فرض <Star className="w-3 h-3 fill-amber-500" />
                          </span>
                        )}
                        <div className="flex-1 space-y-1">
                          <p className="font-bold">{address.title}</p>
                          <p className="text-sm text-muted-foreground">
                            {address.province}، {address.city}
                          </p>
                          <p className="text-sm text-muted-foreground">
                            {address.fullAddress}
                          </p>
                          <p className="text-sm text-muted-foreground">
                            {e2p(address.phoneNumber)}
                          </p>
                        </div>
                      </div>
                    ))
                  )}
                </RadioGroup>
              </Card>

              {/* روش حمل‌ونقل */}
              <Card className="gap-0 rounded-lg p-6 text-base text-card-foreground">
                <h2 className="text-2xl font-bold mb-6 flex items-center gap-2">
                  <Truck className="size-6 text-primary" /> روش حمل‌ونقل
                </h2>
                <RadioGroup
                  name="shippingMethod"
                  value={shippingMethod}
                  onValueChange={setShippingMethod}
                  disabled={isSubmitting}
                  aria-label="انتخاب روش حمل‌ونقل"
                  className="gap-3"
                >
                  {initialShippingMethods?.map((option) => (
                    <div
                      key={option.value}
                      onClick={() => setShippingMethod(option.value)}
                      className={`flex items-center gap-4 rounded-lg border p-4 transition-colors
                      ${shippingMethod === option.value ? "border-primary bg-primary/10" : "border-border hover:border-primary/50"}
                      ${isPending ? "opacity-50 cursor-not-allowed" : ""}`}
                    >
                      <RadioGroupItem
                        id={`checkout-shipping-${option.value}`}
                        value={option.value}
                        aria-label={option.label}
                      />
                      <div className="flex-1">
                        <p className="font-bold">{option.label}</p>
                      <p className="text-sm text-muted-foreground">
                          {e2p(option.time)}
                        </p>
                      </div>
                      <span className="font-bold text-primary">
                        {sp(option.price)} تومان
                      </span>
                    </div>
                  ))}
                </RadioGroup>
              </Card>

              {/* روش پرداخت */}
              <Card className="gap-0 rounded-lg p-6 text-base text-card-foreground">
                <h2 className="text-2xl font-bold mb-6 flex items-center gap-2">
                  <CreditCard className="size-6 text-primary" /> روش پرداخت
                </h2>
                <RadioGroup
                  name="paymentMethod"
                  value={paymentMethod}
                  onValueChange={(value) => setPaymentMethod(value as PaymentMethod)}
                  disabled={isSubmitting}
                  aria-label="انتخاب روش پرداخت"
                  className="gap-3"
                >
                  <div
                    onClick={() => setPaymentMethod("card")}
                    className={`flex items-center gap-4 p-4 border rounded-lg cursor-pointer transition ${
                      paymentMethod === "card"
                        ? "border-primary bg-primary/10"
                        : "border-border hover:border-primary/50"
                    } ${isPending ? "opacity-50 cursor-not-allowed" : ""}`}
                  >
                    <RadioGroupItem
                      id="checkout-payment-card"
                      value="card"
                      aria-label="درگاه پرداخت اینترنتی"
                    />
                    <CreditCard className="size-6 text-muted-foreground" />
                    <span className="font-bold flex-1">
                      درگاه پرداخت اینترنتی
                    </span>
                  </div>

                  <div
                    onClick={() => {
                      if (canPayWithWallet) setPaymentMethod("wallet");
                    }}
                    className={`flex items-center gap-4 p-4 border rounded-lg transition ${
                      !canPayWithWallet
                        ? "cursor-not-allowed border-border opacity-50"
                        : paymentMethod === "wallet"
                          ? "cursor-pointer border-primary bg-primary/10"
                          : "cursor-pointer border-border hover:border-primary/50"
                    } ${isPending ? "opacity-50 cursor-not-allowed" : ""}`}
                  >
                    <RadioGroupItem
                      id="checkout-payment-wallet"
                      value="wallet"
                      aria-label="پرداخت از کیف پول"
                      disabled={!canPayWithWallet}
                    />
                    <WalletIcon className="size-6 text-muted-foreground" />
                    <div className="flex-1">
                      <span className="font-bold block">پرداخت از کیف پول</span>
                      <span className="text-xs text-muted-foreground">
                        موجودی: {sp(walletBalance)} تومان
                        {!canPayWithWallet && " (موجودی کافی نیست)"}
                      </span>
                    </div>
                  </div>
                </RadioGroup>
              </Card>

              {/* کوپن و یادداشت */}
              <Card className="gap-4 rounded-lg p-6 text-base text-card-foreground">
                <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
                  <div className="w-full">
                    <Label htmlFor="couponCode" className="mb-1 block">
                      کد تخفیف (اختیاری)
                    </Label>
                    <Input
                      id="couponCode"
                      type="text"
                      name="couponCode"
                      placeholder="کد تخفیف"
                      value={couponCode}
                      onChange={(e) => setCouponCode(e.target.value)}
                    />
                  </div>
                  <Button
                    type="button"
                    onClick={handleApplyCoupon}
                    disabled={isDiscountPending || !couponCode}
                    className="h-10 min-h-10 w-full px-4 sm:w-auto"
                  >
                    {isDiscountPending ? "در حال بررسی..." : "اعمال کد تخفیف"}
                  </Button>
                </div>

                <div className="w-full pt-4">
                  <Label htmlFor="notes" className="mb-1 block">
                    یادداشت سفارش (اختیاری)
                  </Label>
                  <Textarea
                    id="notes"
                    name="notes"
                    placeholder="توضیحات بیشتر درباره سفارش..."
                    rows={3}
                  />
                </div>
              </Card>
            </fieldset>
          </form>

          {/* خلاصه سفارش */}
          <div className="lg:col-span-1">
            <Card className="sticky top-36 gap-0 rounded-lg p-6 text-base text-card-foreground">
              <h2 className="text-2xl font-bold mb-6 flex items-center gap-2">
                <ClipboardList className="size-6 text-primary" /> خلاصه سفارش
              </h2>
              <div className="mb-4 space-y-3 border-b border-border pb-4">
                <div className="flex justify-between">
                  <span>مجموع تعداد محصولات</span>
                  <span className="font-bold">{sp(totalItemsCount)} محصول</span>
                </div>
                <div className="flex justify-between">
                  <span>مجموع قیمت محصولات</span>
                  <span className="font-bold">
                    {sp(totalProductsPrice)} تومان
                  </span>
                </div>
                <div className="flex justify-between">
                  <span>هزینه حمل‌ونقل</span>
                  <span className="font-bold">{sp(shippingCost)} تومان</span>
                </div>
                {discount && (
                  <div className="flex justify-between text-success">
                    <span>
                      {discount.type === "free_shipping"
                        ? "ارسال رایگان"
                        : `تخفیف (${sp(discount.percent)}٪)`}
                    </span>
                    <span className="font-bold">
                      {sp(discountAmount)} تومان
                    </span>
                  </div>
                )}
              </div>

              <div className="flex justify-between text-xl font-bold">
                <span>جمع کل</span>
                <span className="text-success">
                  {sp(finalPayableAmount)} تومان
                </span>
              </div>

              {hasFailedPayment && (
                <div className="mt-5 rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-900 dark:border-amber-800 dark:bg-amber-900/20 dark:text-amber-200">
                  <p className="font-bold">شما یک پرداخت ناموفق داشته‌اید.</p>
                  <p className="mt-1">
                    برای پرداخت مجدد سفارش قبلی، به صفحه سفارشات پنل کاربری بروید.
                  </p>
                  <Button asChild variant="outline" className="mt-3 border-amber-700 text-amber-900 hover:bg-amber-100 dark:border-amber-500 dark:text-amber-200 dark:hover:bg-amber-950/50">
                    <Link href="/dashboard/orders">مشاهده سفارشات و پرداخت مجدد</Link>
                  </Button>
                </div>
              )}

              <Button
                type="submit"
                form="checkout_form"
                disabled={isSubmitting}
                size="lg"
                className="mt-6 w-full text-base font-bold"
              >
                {isPending
                  ? "درحال پردازش..."
                  : isRedirecting && paymentMethod === "card"
                    ? "درحال انتقال به درگاه..."
                    : "تأیید و پرداخت"}
              </Button>
            </Card>
          </div>
        </div>
      </div>
      {isSubmitting && paymentMethod === "card" && (
        <div className="fixed inset-0 z-9999 flex items-center justify-center bg-black/30 backdrop-blur-sm">
          <Card className="items-center gap-4 rounded-lg bg-popover px-8 py-6 text-popover-foreground">
            <div className="size-10 animate-spin rounded-full border-4 border-primary border-t-transparent motion-reduce:animate-none" />
            <p className="font-bold text-foreground">
              در حال انتقال به درگاه پرداخت...
            </p>
          </Card>
        </div>
      )}
    </div>
  );
}
