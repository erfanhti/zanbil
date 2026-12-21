"use client";

import { useActionState } from "react";
import Link from "next/link";
import { signIn } from "next-auth/react";
import { useRouter } from "next/navigation";
import toast from "react-hot-toast";
import {
  ArrowLeft,
  LockKeyhole,
  Mail,
  ShoppingBag,
} from "lucide-react";
import { signinSchema } from "@/lib/validation";
import InputError from "../../elements/InputError";
import { z } from "zod";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent } from "@/components/ui/card";

type SigninFormErrors = z.inferFlattenedErrors<
  typeof signinSchema
>["fieldErrors"];

interface SigninPageProps {
  callbackUrl?: string;
}

interface SigninActionState {
  success?: boolean;
  message?: string;
  error?: string;
  errors?: SigninFormErrors;
}

function SigninPage({ callbackUrl }: SigninPageProps) {
  const [state, formAction, isPending] = useActionState<
    SigninActionState | null | undefined,
    FormData
  >(signinHandler, null);
  const router = useRouter();
  const safeCallbackUrl =
    callbackUrl?.startsWith("/") && !callbackUrl.startsWith("//")
      ? callbackUrl
      : "/";

  async function signinHandler(
    _previousState: SigninActionState | null | undefined,
    formData: FormData,
  ): Promise<SigninActionState | undefined> {
    const form = Object.fromEntries(formData.entries());
    const validateFields = signinSchema.safeParse(form);

    if (!validateFields.success) {
      return {
        errors: validateFields.error.flatten().fieldErrors,
        message: "لطفاً خطاهای مشخص‌شده را اصلاح کنید",
      };
    }

    try {
      const res = await signIn("credentials", {
        email: form.email,
        password: form.password,
        redirect: false,
      });

      if (res && !res.error) {
        toast.success("با موفقیت وارد حساب کاربری خود شدید", {
          duration: 1500,
        });
        setTimeout(() => router.replace(safeCallbackUrl), 1500);
        return {
          success: true,
          message: "با موفقیت وارد حساب کاربری خود شدید",
        };
      } else if (res?.error) {
        toast.error(res.error, { duration: 2000 });
        return { success: false, error: res.error };
      }
    } catch (error) {
      console.error("Signin Page Error:", error);
      toast.error("مشکلی در سمت سرور رخ داده است");
    }
  }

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
              ورود به حساب کاربری
            </h1>
            <p className="mt-3 text-sm leading-7 text-muted-foreground">
              برای ادامهٔ خرید و پیگیری سفارش‌ها وارد حساب خود شوید.
            </p>
          </div>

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

            <div>
              <div className="mb-2 flex items-center justify-between gap-3">
                <label
                  htmlFor="password"
                  className="text-sm font-semibold text-foreground"
                >
                  رمز عبور
                </label>
                <Link
                  className="text-sm font-medium text-[#004E89] hover:underline dark:text-[#8CC8F0]"
                  href="/forgot-password"
                >
                  فراموشی رمز عبور؟
                </Link>
              </div>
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
                  autoComplete="current-password"
                  placeholder="رمز عبور خود را وارد کنید"
                  className="h-11 rounded-lg pr-11!"
                />
              </div>
              <div className="mt-1.5 min-h-4">
                {state?.errors?.password && (
                  <InputError error={state.errors.password} />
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
                  <span>در حال ورود</span>
                  <span className="h-5 w-5 animate-spin rounded-full border-2 border-white/30 border-t-white" />
                </>
              ) : (
                <>
                  ورود به حساب <ArrowLeft size={17} />
                </>
              )}
            </Button>
          </form>

          <p className="mt-7 text-center text-sm text-muted-foreground">
            حساب کاربری ندارید؟{" "}
            <Link
              className="font-semibold text-[#004E89] hover:underline dark:text-[#8CC8F0]"
              href="/signup"
            >
              ثبت‌نام کنید
            </Link>
          </p>
        </CardContent>
      </Card>
    </main>
  );
}

export default SigninPage;
