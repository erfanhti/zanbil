"use client";

import { createTicket, type TicketActionState } from "@/actions/ticketActions";
import { Loader2, MessageSquarePlus } from "lucide-react";
import { useActionState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { useActionToast } from "@/hooks/useActionToast";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

export default function TicketCreateForm() {
  const router = useRouter();
  const initialState: TicketActionState = {
    success: false,
    message: "",
    actionId: null,
  };
  const [state, formAction, isPending] = useActionState(
    createTicket,
    initialState,
  );

  useActionToast(state);

  useEffect(() => {
    if (state.success && state.ticketId) {
      router.push(`/dashboard/tickets/${state.ticketId}`);
    }
  }, [router, state.success, state.ticketId]);

  return (
    <form
      action={formAction}
      className="overflow-hidden rounded-xl border border-border bg-card text-card-foreground shadow-sm"
    >
      <div className="border-b border-border px-4 py-5 sm:px-6">
        <h2 className="flex items-center gap-3 font-bold text-foreground">
          <span className="flex size-10 items-center justify-center rounded-lg bg-primary/10 text-primary">
            <MessageSquarePlus size={20} />
          </span>
          ثبت تیکت جدید
        </h2>
        <p className="mt-2 text-sm text-muted-foreground">
          موضوع و توضیحات درخواست خود را برای پشتیبانی ارسال کنید.
        </p>
      </div>
      <div className="space-y-5 p-4 sm:p-6">
        <div>
          <Label
            htmlFor="ticket-subject"
            className="mb-2 text-muted-foreground"
          >
            موضوع تیکت
          </Label>
          <Input
            id="ticket-subject"
            name="subject"
            required
            maxLength={160}
            placeholder="مثلاً مشکل در پرداخت سفارش"
            className="h-11"
          />
        </div>
        <div className="grid gap-5 md:grid-cols-2">
          <div>
            <Label
              htmlFor="ticket-category"
              className="mb-2 text-muted-foreground"
            >
              دسته‌بندی
            </Label>
            <Input
              id="ticket-category"
              name="category"
              required
              maxLength={80}
              placeholder="پرداخت، ارسال، محصول..."
              className="h-11"
            />
          </div>
          <div>
            <Label
              htmlFor="ticket-priority"
              className="mb-2 text-muted-foreground"
            >
              اولویت
            </Label>
            <Select
              name="priority"
              defaultValue="normal"
            >
              <SelectTrigger id="ticket-priority" className="mt-0 min-h-11">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="low">کم</SelectItem>
                <SelectItem value="normal">عادی</SelectItem>
                <SelectItem value="high">زیاد</SelectItem>
                <SelectItem value="urgent">فوری</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>
        <div>
          <Label
            htmlFor="ticket-body"
            className="mb-2 text-muted-foreground"
          >
            توضیحات
          </Label>
          <Textarea
            id="ticket-body"
            name="body"
            required
            maxLength={5000}
            rows={6}
            placeholder="جزئیات درخواست خود را بنویسید..."
            className="min-h-36"
          />
        </div>
        <Button
          type="submit"
          disabled={isPending}
          className="min-h-11 w-full gap-2 font-bold"
        >
          {isPending ? (
            <>
              <Loader2 size={18} className="animate-spin" />
              در حال ثبت...
            </>
          ) : (
            "ثبت تیکت"
          )}
        </Button>
      </div>
    </form>
  );
}
