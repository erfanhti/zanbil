"use client";

import { useActionState, useEffect } from "react";
import { signupHandler } from "@/actions/authAction";
import { useRouter } from "next/navigation";
import Link from "next/link";
import {
  ArrowLeft,
  Check,
  LockKeyhole,
  Mail,
  ShoppingBag,
  UserRound,
} from "lucide-react";
import InputError from "../../elements/InputError";
import { useActionToast } from "@/hooks/useActionToast";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent } from "@/components/ui/card";

function SignupPage() {
  const [state, formAction, isPending] = useActionState(signupHandler, null);
  const router = useRouter();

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
            className="mb-7 inline-flex w-fit items-center gap-3 text-foreground"
          >
            <span className="flex h-10 w-10 items-center justify-center rounded-lg bg-[#1A659E] text-white">
              <ShoppingBag size={21} />
            </span>
            <span className="text-lg font-extrabold">نکست شاپ</span>
          </Link>

          <div className="mb-6">
            <h1 className="text-[28px] font-bold leading-tight text-foreground">
              حساب خود را بسازید
            </h1>
            <p className="mt-3 text-sm leading-7 text-muted-foreground">
              چند قدم کوتاه تا تجربهٔ خریدی راحت و یکپارچه.
            </p>
          </div>

          <form action={formAction} className="flex flex-col gap-3.5">
            <div>
              <label
                htmlFor="name"
                className="mb-1.5 block text-sm font-semibold text-foreground"
              >
                نام و نام خانوادگی
              </label>
              <div className="relative">
                <UserRound
                  aria-hidden="true"
                  size={18}
                  className="pointer-events-none absolute right-4 top-1/2 -translate-y-1/2 text-gray-400"
                />
                <Input
                  type="text"
                  name="name"
                  id="name"
                  autoComplete="name"
                  placeholder="نام خود را وارد کنید"
                  className="h-10 rounded-lg pr-11!"
                />
              </div>
              <div className="mt-1 min-h-4">
                {state?.errors?.name && (
                  <InputError error={state.errors.name} />
                )}
              </div>
            </div>

            <div>
              <label
                htmlFor="email"
                className="mb-1.5 block text-sm font-semibold text-foreground"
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
                  className="h-10 rounded-lg pr-11!"
                />
              </div>
              <div className="mt-1 min-h-4">
                {state?.errors?.email && (
                  <InputError error={state.errors.email} />
                )}
              </div>
            </div>

            <div>
              <label
                htmlFor="password"
                className="mb-1.5 block text-sm font-semibold text-foreground"
              >
                رمز عبور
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
                  className="h-10 rounded-lg pr-11!"
                />
              </div>
              <div className="mt-1 min-h-4">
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
                className="mb-1.5 block text-sm font-semibold text-foreground"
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
                  className="h-10 rounded-lg pr-11!"
                />
              </div>
              <div className="mt-1 min-h-4">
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
                  <span>در حال ثبت‌نام</span>
                  <span className="h-5 w-5 animate-spin rounded-full border-2 border-white/30 border-t-white" />
                </>
              ) : (
                <>
                  ساخت حساب کاربری <ArrowLeft size={17} />
                </>
              )}
            </Button>
          </form>

          <p className="mt-5 text-center text-sm text-muted-foreground">
            قبلاً عضو شده‌اید؟{" "}
            <Link
              className="font-semibold text-[#004E89] hover:underline dark:text-[#8CC8F0]"
              href="/signin"
            >
              وارد شوید
            </Link>
          </p>
        </CardContent>
      </Card>
    </main>
  );
}

export default SignupPage;
