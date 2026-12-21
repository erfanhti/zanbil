import Link from "next/link";
import { Headphones, Plus, Ticket as TicketIcon } from "lucide-react";
import { getUserTickets } from "@/actions/ticketActions";
import TicketCreateForm from "@/components/modules/tickets/TicketCreateForm";
import { Suspense } from "react";
import PageSkeleton from "@/components/skeletons/PageSkeletons";
import { connection } from "next/server";
import ErrorPage from "@/components/templates/ErrorPage";
import { e2p } from "@/utils/replaceNumbers";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";

const statusLabels: Record<
  string,
  {
    label: string;
    variant: "info" | "warning" | "success" | "secondary";
  }
> = {
  open: { label: "باز", variant: "info" },
  pending: {
    label: "در انتظار بررسی",
    variant: "warning",
  },
  answered: {
    label: "پاسخ داده شده",
    variant: "success",
  },
  closed: { label: "بسته شده", variant: "secondary" },
};

export default async function UserTicketsPage() {
  return (
    <Suspense fallback={<PageSkeleton variant="list" />}>
      <UserTicketsPageContent />
    </Suspense>
  );
}

async function UserTicketsPageContent() {
  await connection();

  try {
    const tickets = await getUserTickets();
    return (
      <div className="space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="flex items-center gap-3 text-2xl font-bold text-foreground">
              <Headphones className="text-primary" />
              تیکت‌های پشتیبانی
            </h1>
            <p className="mt-2 text-sm text-muted-foreground">
              پیگیری درخواست‌ها و ارتباط با پشتیبانی
            </p>
          </div>
          <Button asChild className="min-h-11 gap-2 text-sm font-bold">
            <Link href="#new">
              تیکت جدید
              <Plus size={17} />
            </Link>
          </Button>
        </div>
        <Card className="gap-0 border-border p-4 shadow-sm sm:p-5">
          <h2 className="mb-4 flex items-center gap-2 font-bold text-foreground">
            <TicketIcon size={18} className="text-primary" />
            تیکت‌های من
            <span className="rounded-lg bg-muted px-2 py-1 text-xs text-muted-foreground">
              {e2p(tickets.length)}
            </span>
          </h2>
          <div className="space-y-3">
            {tickets.length === 0 ? (
              <p className="py-10 text-center text-sm text-muted-foreground">
                هنوز تیکتی ثبت نکرده‌اید.
              </p>
            ) : (
              tickets.map((ticket) => (
                <Link
                  key={ticket._id}
                  href={`/dashboard/tickets/${ticket._id}`}
                  className="block rounded-lg border border-border bg-card p-4 transition-colors hover:border-primary/40 hover:bg-muted/60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                >
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div>
                      <p className="font-bold text-foreground">
                        {ticket.subject}
                      </p>
                      <p className="mt-1 font-mono text-xs text-muted-foreground">
                        {ticket.ticketNumber}
                      </p>
                    </div>
                    <Badge variant={statusLabels[ticket.status].variant}>
                      {statusLabels[ticket.status].label ?? ticket.status}
                    </Badge>
                  </div>
                </Link>
              ))
            )}
          </div>
        </Card>
        <div id="new">
          <TicketCreateForm />
        </div>
      </div>
    );
  } catch (error) {
    return (
      <ErrorPage
        error={
          (error instanceof Error ? error.message : undefined) ||
          "خطا در دریافت اطلاعات صفحه لیست تیکت ها"
        }
      />
    );
  }
}
