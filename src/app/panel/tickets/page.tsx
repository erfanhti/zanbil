import Link from "next/link";
import { Clock3, Headphones, MessageSquareText } from "lucide-react";
import { getAdminTickets, getAdminUsers } from "@/actions/ticketActions";
import AdminTicketFilters from "@/components/modules/tickets/AdminTicketFilters";
import { Suspense } from "react";
import PageSkeleton from "@/components/skeletons/PageSkeletons";
import { connection } from "next/server";
import ErrorPage from "@/components/templates/ErrorPage";
import { e2p } from "@/utils/replaceNumbers";
import { Badge } from "@/components/ui/badge";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import Pagination from "@/components/modules/Pagination";

const statusLabels: Record<
  string,
  {
    label: string;
    variant: "info" | "warning" | "success" | "secondary";
  }
> = {
  open: { label: "باز", variant: "info" },
  pending: { label: "در انتظار بررسی", variant: "warning" },
  answered: { label: "پاسخ داده شده", variant: "success" },
  closed: { label: "بسته شده", variant: "secondary" },
};

const priorityLabels: Record<
  string,
  { label: string; variant: "secondary" | "warning" | "destructive" }
> = {
  low: { label: "کم", variant: "secondary" },
  normal: { label: "عادی", variant: "secondary" },
  high: { label: "زیاد", variant: "warning" },
  urgent: { label: "فوری", variant: "destructive" },
};

interface AdminTicketsPageProps {
  searchParams: Promise<{
    search?: string;
    status?: string;
    priority?: string;
    assignedAdminId?: string;
    page?: string;
  }>;
}

export default async function AdminTicketsPage({
  searchParams,
}: AdminTicketsPageProps) {
  return (
    <Suspense fallback={<PageSkeleton variant="list" />}>
      <AdminTicketsPageContent searchParams={searchParams} />
    </Suspense>
  );
}

async function AdminTicketsPageContent({
  searchParams,
}: AdminTicketsPageProps) {
  await connection();

  try {
    const params = await searchParams;
    const [admins, result] = await Promise.all([
      getAdminUsers(),
      getAdminTickets({
        search: params.search,
        status: params.status as
          "open" | "pending" | "answered" | "closed" | undefined,
        priority: params.priority as
          "low" | "normal" | "high" | "urgent" | undefined,
        assignedAdminId: params.assignedAdminId,
        page: Number(params.page) || 1,
      }),
    ]);
    const { tickets, total, totalPages } = result;
    return (
      <div className="space-y-4" dir="rtl">
        <Card className="gap-0 border-border p-0 shadow-sm">
          <CardHeader className="border-b border-border bg-muted/30 p-4 sm:p-5">
            <CardTitle className="flex items-center gap-3 text-xl font-bold text-foreground">
              <span className="flex size-10 items-center justify-center rounded-lg bg-primary/10 text-primary">
                <Headphones className="size-5" />
              </span>
              مدیریت تیکت‌ها
            </CardTitle>
            <CardDescription>رسیدگی به درخواست‌های کاربران</CardDescription>
          </CardHeader>
        </Card>

        <Card className="gap-0 border-border p-0 shadow-sm">
          <CardHeader className="border-b border-border p-4 sm:p-5">
            <CardTitle className="flex items-center gap-2 text-base font-bold text-foreground">
              همهٔ تیکت‌ها
              <Badge variant="muted">{e2p(total)}</Badge>
            </CardTitle>
          </CardHeader>
          <CardContent className="gap-0 p-4 sm:p-5">
          <AdminTicketFilters admins={admins} />
          <div className="space-y-3" aria-live="polite">
            {tickets.length === 0 ? (
              <div className="flex flex-col items-center gap-2 py-10 text-center text-sm text-muted-foreground">
                <MessageSquareText className="size-8" />
                تیکتی وجود ندارد.
              </div>
            ) : (
              tickets.map((ticket) => (
                <Link
                  key={ticket._id}
                  href={`/panel/tickets/${ticket._id}`}
                  className="block rounded-lg border border-border bg-card p-4 transition-colors hover:border-primary/40 hover:bg-muted/50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                >
                  <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                    <div className="min-w-0">
                      <p className="wrap-break-word font-semibold text-foreground">
                        {ticket.subject}
                      </p>
                      <div className="mt-2 flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
                        <span className="font-mono" dir="ltr">{ticket.ticketNumber}</span>
                        <span aria-hidden="true">·</span>
                        <span>{ticket.category}</span>
                        <span aria-hidden="true">·</span>
                        <span className="flex items-center gap-1">
                          <Clock3 className="size-3.5" />
                          {e2p(new Date(ticket.lastMessageAt).toLocaleDateString("fa-IR"))}
                        </span>
                      </div>
                    </div>
                    <div className="flex flex-wrap items-center gap-2">
                      <Badge variant={statusLabels[ticket.status]?.variant ?? "secondary"}>
                        {statusLabels[ticket.status]?.label ?? ticket.status}
                      </Badge>
                      <Badge variant={priorityLabels[ticket.priority]?.variant ?? "secondary"}>
                        اولویت: {priorityLabels[ticket.priority]?.label ?? ticket.priority}
                      </Badge>
                      <Badge variant={ticket.lastMessageBy === "USER" ? "info" : "muted"}>
                        {ticket.lastMessageBy === "USER" ? "پیام کاربر" : "پاسخ پشتیبانی"}
                      </Badge>
                    </div>
                  </div>
                </Link>
              ))
            )}
          </div>
          {totalPages > 1 && (
            <div className="mt-4 border-t border-border">
              <Pagination currentPage={Number(params.page) || 1} totalPages={totalPages} />
            </div>
          )}
          </CardContent>
        </Card>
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
