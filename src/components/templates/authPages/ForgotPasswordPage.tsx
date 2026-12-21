"use client";

import { useActionState } from "react";
import { requestPasswordReset } from "@/actions/passwordResetActions";
import Link from "next/link";
import {
  ArrowRight,
  CheckCircle2,
  Mail,
  ShoppingBag,
} from "lucide-react";
import InputError from "../../elements/InputError";
import type { ForgotPasswordActionState } from "@/actions/passwordResetActions";
import { useActionToast } from "@/hooks/useActionToast";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent } from "@/components/ui/card";

function ForgotPasswordPage() {
  const [state, formAction, isPending] = useActionState<
    ForgotPasswordActionState | null | undefined,
    FormData
  >(requestPasswordReset, null);

  useActionToast(
    state ?? { success: false, message: "", actionId: null },
    3000,
  );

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

          <div className="mb-8">
            <h1 className="text-[28px] font-bold leading-tight text-foreground">
              بازیابی رمز عبور
            </h1>
            <p className="mt-3 text-sm leading-7 text-muted-foreground">
              ایمیل حساب کاربری‌تان را وارد کنید تا لینک بازیابی برای شما ارسال
              شود.
            </p>
          </div>

          {state?.success === true ? (
            <div className="flex items-start gap-3 rounded-2xl border border-emerald-200 bg-emerald-50 p-4 dark:border-emerald-800/50 dark:bg-emerald-900/20">
              <CheckCircle2
                size={21}
                className="mt-0.5 shrink-0 text-emerald-600 dark:text-emerald-400"
              />
              <p className="text-sm leading-7 text-emerald-800 dark:text-emerald-300">
                {state.message}
              </p>
            </div>
          ) : (
            <form action={formAction} className="flex flex-col gap-5">
              <div>
                <label
                  htmlFor="email"
                  className="mb-2 block text-sm font-semibold text-foreground"
                >
                  ایمیل
                </label>
                <div className="relative">
                  <Mail
                    aria-hidden="true"
                    size={18}
                    className="pointer-events-none absolute right-4 top-1/2 -translate-y-1/2 text-gray-400"
                  />
                  <Input
                    type="email"
                    name="email"
                    id="email"
                    autoComplete="email"
                    placeholder="name@example.com"
                    className="h-11 rounded-lg pr-11!"
                  />
                </div>
                <div className="mt-1.5 min-h-4">
                  {state?.errors?.email && (
                    <InputError error={state.errors.email} />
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
                    <span>در حال ارسال</span>
                    <span className="h-5 w-5 animate-spin rounded-full border-2 border-white/30 border-t-white" />
                  </>
                ) : (
                  <>
                    ارسال لینک بازیابی <ArrowRight size={17} />
                  </>
                )}
              </Button>
            </form>
          )}

          <Link
            href="/signin"
            className="mt-7 inline-flex items-center justify-center gap-2 text-sm font-semibold text-[#004E89] hover:underline dark:text-[#8CC8F0]"
          >
            <ArrowRight size={16} /> بازگشت به صفحهٔ ورود
          </Link>
        </CardContent>
      </Card>
    </main>
  );
}

export default ForgotPasswordPage;
