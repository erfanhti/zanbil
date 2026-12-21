"use client";

import { useActionState, useEffect } from "react";
import { resetPassword } from "@/actions/passwordResetActions";
import { useRouter } from "next/navigation";
import Link from "next/link";
import {
  AlertTriangle,
  ArrowLeft,
  Check,
  LockKeyhole,
  ShoppingBag,
} from "lucide-react";
import InputError from "../../elements/InputError";
import type { ResetPasswordActionState } from "@/actions/passwordResetActions";
import { useActionToast } from "@/hooks/useActionToast";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent } from "@/components/ui/card";

interface ResetPasswordPageProps {
  token: string;
  isValidToken: boolean;
}

function ResetPasswordPage({ token, isValidToken }: ResetPasswordPageProps) {
  const router = useRouter();
  const resetPasswordWithToken = resetPassword.bind(null, token);
  const [state, formAction, isPending] = useActionState<
    ResetPasswordActionState | null | undefined,
    FormData
  >(resetPasswordWithToken, null);

  useActionToast(
    state ?? { success: false, message: "", actionId: null },
    1500,
  );

  useEffect(() => {
    if (!state) return;

    if (state.success === true) {
      const timer = setTimeout(() => router.push("/signin"), 1600);
      return () => clearTimeout(timer);
    }
  }, [state, router]);

  return (
    <main className="relative flex min-h-screen w-full items-center justify-center overflow-hidden bg-[#F8FAFC] px-4 py-8 dark:bg-[#0F172A] sm:px-8">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-36 -top-40 h-96 w-96 rounded-full bg-[#F7C59F]/35 blur-3xl"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-48 -left-32 h-120 w-120 rounded-full bg-[#EFEFD0]/55 blur-3xl"
      />

      <Card className="relative w-full max-w-md border-border bg-card shadow-[0_4px_12px_rgba(15,23,42,0.12)] dark:shadow-none">
        <CardContent className="gap-0 px-6 py-8 sm:px-8 sm:py-10">
          <Link
            href="/"
            className="mb-8 inline-flex w-fit items-center gap-3 text-foreground"
          >
            <span className="flex h-10 w-10 items-center justify-center rounded-lg bg-[#1A659E] text-white">
              <ShoppingBag size={21} />
            </span>
            <span className="text-lg font-extrabold">نکست شاپ</span>
          </Link>

          {!isValidToken ? (
            <>
              <div className="mb-6 flex h-14 w-14 items-center justify-center rounded-2xl bg-rose-50 text-rose-600 dark:bg-rose-400/10 dark:text-rose-300">
                <AlertTriangle size={26} />
              </div>
              <span className="mb-3 inline-flex w-fit items-center gap-2 rounded-full bg-rose-50 px-3 py-1.5 text-xs font-semibold text-rose-700 dark:bg-rose-400/10 dark:text-rose-300">
                لینک بازیابی
              </span>
              <h1 className="text-[28px] font-bold leading-tight text-foreground">
                لینک نامعتبر یا منقضی شده
              </h1>
              <p className="mt-3 text-sm leading-7 text-muted-foreground">
                این لینک بازیابی دیگر معتبر نیست. لطفاً دوباره درخواست بازیابی
                رمز عبور بدهید.
              </p>
              <Link
                href="/forgot-password"
                className="mt-7 inline-flex h-12 w-full items-center justify-center gap-2 rounded-lg bg-[#1A659E] px-5 py-3 text-base font-semibold text-white transition hover:bg-[#004E89]"
              >
                <span>درخواست لینک جدید</span>
                <ArrowLeft size={17} />
              </Link>
              <Link
                href="/signin"
                className="mt-5 inline-flex items-center justify-center gap-2 text-sm font-semibold text-[#004E89] hover:underline dark:text-[#8CC8F0]"
              >
                <ArrowLeft size={16} /> بازگشت به ورود
              </Link>
            </>
          ) : (
            <>
              <div className="mb-8">
                <h1 className="text-[28px] font-bold leading-tight text-foreground">
                  تنظیم رمز عبور جدید
                </h1>
                <p className="mt-3 text-sm leading-7 text-muted-foreground">
                  برای امنیت بیشتر، رمزی انتخاب کنید که قبلاً استفاده نکرده‌اید.
                </p>
              </div>

              <form action={formAction} className="flex flex-col gap-5">
                <div>
                  <label
                    htmlFor="password"
                    className="mb-2 block text-sm font-semibold text-foreground"
                  >
                    رمز عبور جدید
                  </label>
                  <div className="relative">
                    <LockKeyhole
                      aria-hidden="true"
                      size={18}
                      className="pointer-events-none absolute right-4 top-1/2 -translate-y-1/2 text-gray-400"
                    />
                    <Input
                      type="password"
                      name="password"
                      id="password"
                      autoComplete="new-password"
                      placeholder="حداقل ۸ کاراکتر"
                      className="h-11 rounded-lg pr-11!"
                    />
                  </div>
                  <div className="mt-1.5 min-h-4">
                    {state?.errors?.password && (
                      <InputError error={state.errors.password} />
                    )}
                  </div>
                  <p className="mt-1 text-xs leading-5 text-muted-foreground">
                    حداقل ۸ کاراکتر، شامل حروف انگلیسی و عدد
                  </p>
                </div>

                <div>
                  <label
                    htmlFor="confirmPassword"
                    className="mb-2 block text-sm font-semibold text-foreground"
                  >
                    تکرار رمز عبور
                  </label>
                  <div className="relative">
                    <Check
                      aria-hidden="true"
                      size={18}
                      className="pointer-events-none absolute right-4 top-1/2 -translate-y-1/2 text-gray-400"
                    />
                    <Input
                      type="password"
                      name="confirmPassword"
                      id="confirmPassword"
                      autoComplete="new-password"
                      placeholder="رمز عبور را دوباره وارد کنید"
                      className="h-11 rounded-lg pr-11!"
                    />
                  </div>
                  <div className="mt-1.5 min-h-4">
                    {state?.errors?.confirmPassword && (
                      <InputError error={state.errors.confirmPassword} />
                    )}
                  </div>
                </div>

                <Button
                  type="submit"
                  disabled={isPending}
                  className="mt-1 h-12 w-full rounded-lg bg-[#1A659E] text-base font-semibold text-white hover:bg-[#004E89]"
                >
                  {isPending ? (
                    <>
                      <span>در حال ثبت</span>
                      <span className="h-5 w-5 animate-spin rounded-full border-2 border-white/30 border-t-white" />
                    </>
                  ) : (
                    <>
                      ثبت رمز عبور جدید <ArrowLeft size={17} />
                    </>
                  )}
                </Button>
              </form>
            </>
          )}
        </CardContent>
      </Card>
    </main>
  );
}

export default ResetPasswordPage;
