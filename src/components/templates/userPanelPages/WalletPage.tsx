"use client";

import { useEffect, useState, useTransition, useActionState } from "react";
import { useRouter, useSearchParams, usePathname } from "next/navigation";
import { sp, e2p } from "@/utils/replaceNumbers";
import InputError from "@/components/elements/InputError";
import toast from "react-hot-toast";
import { useActionToast } from "@/hooks/useActionToast";
import type { IWalletTransaction } from "@/models/WalletTransaction";
import {
  requestWalletCharge,
  getMyWalletTransactions,
  type WalletChargeActionState,
} from "@/actions/walletActions";
import {
  Wallet as WalletIcon,
  ArrowDownCircle,
  ArrowUpCircle,
  Loader2,
  ChevronRight,
  ChevronLeft,
  History,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

interface WalletPageProps {
  initialBalance: number;
  initialTransactions: IWalletTransaction[];
  totalPages: number;
  total: number;
}

const TYPE_MAP: Record<
  IWalletTransaction["type"],
  { label: string; color: string; sign: "+" | "-" }
> = {
  charge: {
    label: "شارژ کیف پول",
    color: "text-success",
    sign: "+",
  },
  payment: {
    label: "پرداخت سفارش",
    color: "text-destructive",
    sign: "-",
  },
  refund: {
    label: "بازگشت وجه",
    color: "text-success",
    sign: "+",
  },
  admin_add: {
    label: "افزایش توسط ادمین",
    color: "text-success",
    sign: "+",
  },
  admin_deduct: {
    label: "کاهش توسط ادمین",
    color: "text-destructive",
    sign: "-",
  },
};

const initialState: WalletChargeActionState = {
  success: false,
  message: "",
  errors: {},
  redirect: false,
  paymentUrl: "",
  actionId: null,
};

const QUICK_AMOUNTS = [100000, 200000, 500000, 1000000, 5000000];

export default function WalletPage({
  initialBalance,
  initialTransactions,
  totalPages: initialTotalPages,
  total: initialTotal,
}: WalletPageProps) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  const [amount, setAmount] = useState("");
  const [state, formAction, isPending] = useActionState<
    WalletChargeActionState,
    FormData
  >(requestWalletCharge, initialState);

  useActionToast(state, 2500);

  const [transactionsData, setTransactionsData] = useState({
    transactions: initialTransactions,
    totalPages: initialTotalPages,
    total: initialTotal,
  });
  const [page, setPage] = useState(1);
  const [isListPending, startTransition] = useTransition();

  useEffect(() => {
    const status = searchParams.get("status");
    if (!status) return;

    if (status === "success")
      toast.success("کیف پول شما با موفقیت شارژ شد", { duration: 3000 });
    else if (status === "failed")
      toast.error("شارژ کیف پول ناموفق بود", { duration: 4000 });
    else if (status === "review")
      toast.error(
        "پرداخت ثبت شده اما تأیید شارژ کیف پول کامل نشد؛ موجودی پس از بررسی به‌روزرسانی می‌شود",
        { duration: 6000 },
      );

    const params = new URLSearchParams(searchParams);
    params.delete("status");
    router.replace(
      params.toString() ? `${pathname}?${params.toString()}` : pathname,
      { scroll: false },
    );
  }, []);

  useEffect(() => {
    if (state.success === true && state.redirect && state.paymentUrl) {
      window.location.href = state.paymentUrl;
    }
  }, [state]);

  const fetchPage = (newPage: number) => {
    setPage(newPage);
    startTransition(async () => {
      const result = await getMyWalletTransactions({
        page: newPage,
        limit: 10,
      });
      if (result.success && result.totalPages && result.total) {
        setTransactionsData({
          transactions: result.transactions,
          totalPages: result.totalPages,
          total: result.total,
        });
      }
    });
  };

  const { transactions, totalPages } = transactionsData;

  return (
    <div className="space-y-6">
      {/* هدر و موجودی */}
      <Card className="gap-0 border-primary/20 bg-primary p-6 text-primary-foreground shadow-sm">
        <div className="flex items-center gap-3 mb-2">
          <div className="rounded-lg bg-primary-foreground/15 p-2.5">
            <WalletIcon className="w-6 h-6" />
          </div>
          <h1 className="text-xl font-bold">کیف پول من</h1>
        </div>
        <p className="mb-1 text-sm text-primary-foreground/75">موجودی فعلی</p>
        <p className="text-3xl font-black">{sp(initialBalance)} تومان</p>
      </Card>

      {/* فرم شارژ */}
      <Card className="gap-0 border-border p-4 shadow-sm sm:p-6">
        <h2 className="mb-5 flex items-center gap-2 font-bold text-foreground">
          <span className="h-6 w-1.5 rounded-full bg-brand-accent"></span>
          شارژ کیف پول
        </h2>

        <form action={formAction} className="space-y-4">
          <div>
            <Label htmlFor="wallet-amount" className="mb-2 text-muted-foreground">
              مبلغ شارژ (تومان)
            </Label>
            <Input
              id="wallet-amount"
              type="number"
              name="amount"
              min="100000"
              step="10000"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              placeholder="حداقل ۱۰۰,۰۰۰ تومان"
              className="min-h-11"
            />
            <InputError error={state?.errors?.amount} />
          </div>

          <div className="flex flex-wrap gap-2">
            {QUICK_AMOUNTS.map((q) => (
              <Button
                key={q}
                type="button"
                onClick={() => setAmount(String(q))}
                variant={amount === String(q) ? "default" : "outline"}
                className={`min-h-11 rounded-lg px-4 text-sm font-medium ${
                  amount === String(q)
                    ? "border-primary"
                    : "border-border text-muted-foreground"
                }`}
              >
                {sp(q)} تومان
              </Button>
            ))}
          </div>

          <Button
            type="submit"
            disabled={isPending}
            className="min-h-11 w-full font-bold"
          >
            {isPending ? (
              <>
                <Loader2 size={18} className="animate-spin" />
                در حال اتصال به درگاه...
              </>
            ) : (
              "شارژ از طریق درگاه پرداخت"
            )}
          </Button>
        </form>
      </Card>

      {/* تاریخچه تراکنش‌ها */}
      <Card className="gap-0 border-border p-4 shadow-sm sm:p-6">
        <h2 className="mb-5 flex flex-wrap items-center gap-2 font-bold text-foreground">
          <History className="size-5 text-primary" />
          تاریخچه تراکنش‌ها
          <span className="rounded-full bg-muted px-2 py-0.5 text-xs font-normal text-muted-foreground">
            {e2p(transactionsData.total)} تراکنش
          </span>
        </h2>

        {transactions.length === 0 ? (
          <p className="py-10 text-center text-sm text-muted-foreground">
            هنوز تراکنشی در کیف پول شما ثبت نشده است
          </p>
        ) : (
          <div className="space-y-2">
            {transactions.map((t) => {
              const info = TYPE_MAP[t.type] || {
                label: t.type,
                color: "text-muted-foreground",
                sign: "",
              };
              const isPositive = info.sign === "+";
              return (
                <div
                  key={t._id}
                  className="flex items-center justify-between gap-3 rounded-lg border border-border bg-muted/40 p-3"
                >
                  <div className="flex items-center gap-3">
                    <div
                      className={`flex size-10 shrink-0 items-center justify-center rounded-lg ${
                        isPositive
                          ? "bg-success/10"
                          : "bg-destructive/10"
                      }`}
                    >
                      {isPositive ? (
                        <ArrowUpCircle
                          size={18}
                          className="text-success"
                        />
                      ) : (
                        <ArrowDownCircle
                          size={18}
                          className="text-destructive"
                        />
                      )}
                    </div>
                    <div>
                      <p className="text-sm font-bold text-foreground">
                        {info.label}
                      </p>
                      {t.description && (
                        <p className="mt-0.5 text-xs text-muted-foreground">
                          {t.description}
                        </p>
                      )}
                      <p className="mt-0.5 text-xs text-muted-foreground">
                        {t.createdAt &&
                          e2p(
                            new Date(t.createdAt).toLocaleDateString("fa-IR"),
                          )}
                      </p>
                    </div>
                  </div>
                  <span className={`shrink-0 text-sm font-bold ${info.color}`}>
                    {info.sign} {sp(t.amount)} تومان
                  </span>
                </div>
              );
            })}
          </div>
        )}

        {totalPages > 1 && (
          <div className="mt-4 flex items-center justify-between border-t border-border pt-4">
            <p className="text-xs text-muted-foreground">
              صفحه {e2p(page)} از {e2p(totalPages)}
            </p>
            <div className="flex items-center gap-2">
              <Button
                type="button"
                variant="outline"
                size="icon"
                disabled={page <= 1 || isListPending}
                onClick={() => fetchPage(page - 1)}
                className="size-11 rounded-lg"
              >
                <ChevronRight size={14} />
              </Button>
              <Button
                type="button"
                variant="outline"
                size="icon"
                disabled={page >= totalPages || isListPending}
                onClick={() => fetchPage(page + 1)}
                className="size-11 rounded-lg"
              >
                <ChevronLeft size={14} />
              </Button>
            </div>
          </div>
        )}
      </Card>
    </div>
  );
}
