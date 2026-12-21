"use client";

import InputError from "@/components/elements/InputError";
import { sp } from "@/utils/replaceNumbers";
import { Loader2, Minus, Plus, Wallet as WalletIcon, X } from "lucide-react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useActionState, useEffect, useState, useTransition } from "react";
import {
  type AdminWalletActionState,
  adminAdjustWallet,
  getUserWallet,
} from "@/actions/walletActions";
import { useActionToast } from "@/hooks/useActionToast";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";

interface EditUserWalletModalProps {
  userId: string;
  userName: string;
}

type WalletActionType = "add" | "deduct";

const initialState: AdminWalletActionState = {
  success: false,
  message: "",
  actionId: null,
};

function EditUserWalletModal({ userId, userName }: EditUserWalletModalProps) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  const [balance, setBalance] = useState<number | null>(null);
  const [isBalancePending, startTransition] = useTransition();
  const [actionType, setActionType] = useState<WalletActionType>("add");
  const [state, formAction, isPending] = useActionState<
    AdminWalletActionState,
    FormData
  >(adminAdjustWallet, initialState);

  useActionToast(state, 1500);

  useEffect(() => {
    if (!userId) {
      setBalance(null);
      return;
    }

    setBalance(null);
    startTransition(async () => {
      const result = await getUserWallet(userId);
      if (result.success && typeof result.balance === "number") {
        setBalance(result.balance);
      }
    });
  }, [userId]);

  useEffect(() => {
    if (state.success === true && typeof state.newBalance === "number") {
      setBalance(state.newBalance);
    }
  }, [state]);

  const closeModal = () => {
    const params = new URLSearchParams(searchParams);
    params.delete("walletUserId");
    router.replace(`${pathname}?${params.toString()}`, { scroll: false });
  };

  if (!userId) return null;

  return (
    <Dialog
      open
      onOpenChange={(open) => {
        if (!open && !isPending) closeModal();
      }}
    >
      <DialogContent
        showCloseButton={false}
        className="max-h-[90dvh] gap-5 overflow-y-auto sm:p-6"
      >
        <Button
          type="button"
          variant="ghost"
          size="icon-sm"
          disabled={isPending}
          onClick={closeModal}
          aria-label="بستن پنجرهٔ مدیریت کیف پول"
          className="absolute inset-e-4 top-4"
        >
          <X />
        </Button>
        <DialogHeader className="pe-8">
          <DialogTitle>مدیریت کیف پول</DialogTitle>
          <DialogDescription>
            {userName ? `کاربر: ${userName}` : "کاربر ناشناس"}
          </DialogDescription>
        </DialogHeader>

        <div className="flex items-center gap-3 rounded-lg border border-info/20 bg-info/5 p-3">
          <span className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-info/10 text-info">
            <WalletIcon className="size-5" />
          </span>
          <div className="min-w-0">
            <p className="text-xs text-muted-foreground">موجودی فعلی</p>
            <p className="font-bold text-info">
              {isBalancePending
                ? "در حال دریافت…"
                : `${sp(balance) ?? "۰"} تومان`}
            </p>
          </div>
        </div>

        <form action={formAction} className="flex flex-col gap-4">
          <input type="hidden" name="userId" value={userId} />
          <input type="hidden" name="action" value={actionType} />

          <div className="grid grid-cols-2 gap-2">
            <Button
              type="button"
              variant={actionType === "add" ? "default" : "outline"}
              aria-pressed={actionType === "add"}
              onClick={() => setActionType("add")}
              className={`min-h-11 gap-2 ${actionType === "add" ? "bg-success text-success-foreground hover:bg-success/90" : ""}`}
            >
              <Plus className="size-4" />
              افزایش موجودی
            </Button>
            <Button
              type="button"
              variant={actionType === "deduct" ? "destructive" : "outline"}
              aria-pressed={actionType === "deduct"}
              onClick={() => setActionType("deduct")}
              className="min-h-11 gap-2"
            >
              <Minus className="size-4" />
              کاهش موجودی
            </Button>
          </div>

          <div className="space-y-2">
            <label htmlFor="wallet-adjustment-amount" className="text-sm font-medium text-foreground">
              مبلغ (تومان)
            </label>
            <Input
              id="wallet-adjustment-amount"
              type="number"
              name="amount"
              min="1"
              inputMode="numeric"
              placeholder="مثلاً ۱۰۰٬۰۰۰"
              aria-invalid={Boolean(state.errors?.amount)}
            />
            <InputError error={state.errors?.amount} />
          </div>

          <div className="space-y-2">
            <label htmlFor="wallet-adjustment-description" className="text-sm font-medium text-foreground">
              یادداشت (اختیاری)
            </label>
            <Input
              id="wallet-adjustment-description"
              type="text"
              name="description"
              placeholder="دلیل تغییر موجودی"
            />
          </div>

          <DialogFooter className="flex-row gap-2 pt-1">
            <Button
              type="submit"
              variant={actionType === "add" ? "default" : "destructive"}
              disabled={isPending}
              className={`flex-1 ${actionType === "add" ? "bg-success text-success-foreground hover:bg-success/90" : ""}`}
            >
              {isPending ? (
                <>
                  <Loader2 className="size-4 animate-spin" />
                  در حال ثبت…
                </>
              ) : actionType === "add" ? (
                "افزایش موجودی"
              ) : (
                "کاهش موجودی"
              )}
            </Button>
            <Button
              type="button"
              variant="outline"
              disabled={isPending}
              onClick={closeModal}
              className="flex-1"
            >
              انصراف
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}

export default EditUserWalletModal;
