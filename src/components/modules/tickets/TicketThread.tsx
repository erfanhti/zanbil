"use client";

import {
  closeTicket,
  getTicketForUser,
  sendTicketMessage,
  updateTicketAdmin,
} from "@/actions/ticketActions";
import {
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Clock3,
  History,
  Loader2,
  Lock,
  Save,
  Send,
  UserRound,
} from "lucide-react";
import { useState } from "react";
import { useRouter } from "next/navigation";
import toast from "react-hot-toast";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";

interface AdminUser {
  _id: string;
  name: string;
  email: string;
}
interface TicketHistory {
  action: "status_changed" | "priority_changed" | "assigned";
  from?: string | null;
  to?: string | null;
  changedBy: string;
  changedAt?: string;
}
interface TicketThreadProps {
  ticket: {
    _id: string;
    ticketNumber: string;
    subject: string;
    status: string;
    category?: string;
    priority?: string;
    assignedAdminId?: string | null;
    createdAt?: string;
    history?: TicketHistory[];
  };
  messages: Array<{
    _id: string;
    body: string;
    senderRole: "USER" | "ADMIN";
    createdAt?: string;
  }>;
  currentPage?: number;
  totalPages?: number;
  isAdmin?: boolean;
  admins?: AdminUser[];
  userName?: string;
}

const statuses = {
  open: "باز",
  pending: "در انتظار بررسی",
  answered: "پاسخ داده شده",
  closed: "بسته شده",
};
const statusVariants = {
  open: "info",
  pending: "warning",
  answered: "success",
  closed: "secondary",
} as const;
const priorities = {
  low: { label: "کم", variant: "secondary" },
  normal: { label: "عادی", variant: "secondary" },
  high: { label: "زیاد", variant: "warning" },
  urgent: { label: "فوری", variant: "destructive" },
} as const;
const historyLabels = {
  status_changed: "تغییر وضعیت",
  priority_changed: "تغییر اولویت",
  assigned: "تغییر مسئول",
};

function formatHistoryValue(
  action: TicketHistory["action"],
  value: string | null | undefined,
  admins: AdminUser[],
) {
  if (!value) return action === "assigned" ? "بدون مسئول" : "بدون مقدار";
  if (action === "status_changed") {
    return statuses[value as keyof typeof statuses] ?? value;
  }
  if (action === "priority_changed") {
    return priorities[value as keyof typeof priorities]?.label ?? value;
  }
  return admins.find((admin) => admin._id === value)?.name ?? "مسئول فروشگاه";
}

export default function TicketThread({
  ticket,
  messages: initialMessages,
  currentPage = 1,
  totalPages = 1,
  isAdmin = false,
  admins = [],
  userName = "\u06a9\u0627\u0631\u0628\u0631",
}: TicketThreadProps) {
  const router = useRouter();
  const [messages, setMessages] = useState(initialMessages);
  const [page, setPage] = useState(currentPage);
  const [pages, setPages] = useState(totalPages);
  const [status, setStatus] = useState(ticket.status);
  const [priority, setPriority] = useState(ticket.priority ?? "normal");
  const [assignedAdminId, setAssignedAdminId] = useState(
    ticket.assignedAdminId ?? "",
  );
  const [body, setBody] = useState("");
  const [pending, setPending] = useState(false);
  const [notice, setNotice] = useState("");
  const priorityInfo = priorities[priority as keyof typeof priorities] ?? {
    label: priority,
    variant: "secondary" as const,
  };
  const formatDate = (value?: string) => {
    if (!value) return "زمان نامشخص";
    const date = new Date(value);
    return Number.isNaN(date.getTime())
      ? "زمان نامشخص"
      : new Intl.DateTimeFormat("fa-IR", {
          dateStyle: "medium",
          timeStyle: "short",
        }).format(date);
  };

  async function sendMessage() {
    setPending(true);
    const result = await sendTicketMessage(ticket._id, body);
    setPending(false);
    if (result.success) toast.success(result.message);
    else toast.error(result.message);
    if (result.success) {
      const optimisticMessage = {
        _id: `optimistic-${Date.now()}`,
        body: body.trim(),
        senderRole: isAdmin ? ("ADMIN" as const) : ("USER" as const),
        createdAt: new Date().toISOString(),
      };
      setMessages((currentMessages) => [...currentMessages, optimisticMessage]);
      setStatus(isAdmin ? "answered" : "open");
      setBody("");
      router.refresh();
    }
  }
  async function close() {
    setPending(true);
    const result = await closeTicket(ticket._id);
    setPending(false);
    if (result.success) toast.success(result.message);
    else toast.error(result.message);
    if (result.success) {
      setStatus("closed");
      router.refresh();
    }
  }
  async function saveAdminChanges() {
    setPending(true);
    const result = await updateTicketAdmin(ticket._id, {
      status: status as "open" | "pending" | "answered" | "closed",
      priority: priority as "low" | "normal" | "high" | "urgent",
      assignedAdminId: assignedAdminId || null,
    });
    setPending(false);
    if (result.success) toast.success(result.message);
    else toast.error(result.message);
    if (result.success) router.refresh();
  }
  async function changePage(nextPage: number) {
    if (nextPage < 1 || nextPage > pages || pending) return;
    setPending(true);
    const data = await getTicketForUser(ticket._id, nextPage);
    setPending(false);
    if (data) {
      setMessages(data.messages);
      setPage(data.currentPage);
      setPages(data.totalPages);
    }
  }

  return (
    <section className="mx-auto max-w-4xl space-y-6">
      <Card className="gap-0 border-border p-4 shadow-sm sm:p-6">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <div className="mb-2 flex flex-wrap items-center gap-3 text-xs text-muted-foreground">
              <span className="font-mono" dir="ltr">{ticket.ticketNumber}</span>
              <span className="flex items-center gap-1">
                <Clock3 size={12} />
                ارسال: {formatDate(ticket.createdAt)}
              </span>
            </div>
            <h1 className="text-xl font-bold text-foreground">
              {ticket.subject}
            </h1>
            <div className="mt-3 flex flex-wrap gap-2">
              <Badge variant={statusVariants[status as keyof typeof statusVariants] ?? "secondary"}>
                {statuses[status as keyof typeof statuses] ?? status}
              </Badge>
              {ticket.category && (
                <Badge variant="outline">
                  {ticket.category}
                </Badge>
              )}
              <Badge variant={priorityInfo.variant}>
                اولویت: {priorityInfo.label}
              </Badge>
            </div>
          </div>
          {status !== "closed" && (
            <Button
              type="button"
              onClick={close}
              disabled={pending}
              variant="destructive"
              className="min-h-11 gap-2 text-sm"
            >
              <Lock size={16} />
              بستن تیکت
            </Button>
          )}
        </div>
      </Card>
      {isAdmin && (
        <Card className="gap-0 border-primary/20 bg-primary/5 p-4 shadow-sm sm:p-5">
          <h2 className="mb-4 font-bold text-foreground">
            مدیریت تیکت
          </h2>
          <div className="grid gap-4 md:grid-cols-3">
            <div className="min-w-0 space-y-2">
              <Label htmlFor="admin-ticket-detail-status" className="text-muted-foreground">
                وضعیت
              </Label>
              <Select
                value={status}
                onValueChange={setStatus}
              >
                <SelectTrigger id="admin-ticket-detail-status" className="min-h-11">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="open">باز</SelectItem>
                  <SelectItem value="pending">در انتظار بررسی</SelectItem>
                  <SelectItem value="answered">پاسخ داده شده</SelectItem>
                  <SelectItem value="closed">بسته شده</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="min-w-0 space-y-2">
              <Label htmlFor="admin-ticket-detail-priority" className="text-muted-foreground">
                اولویت
              </Label>
              <Select
                value={priority}
                onValueChange={setPriority}
              >
                <SelectTrigger id="admin-ticket-detail-priority" className="min-h-11">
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
            <div className="min-w-0 space-y-2">
              <Label htmlFor="admin-ticket-detail-assignee" className="text-muted-foreground">
                مسئول
              </Label>
              <Select
                value={assignedAdminId}
                onValueChange={(value) =>
                  setAssignedAdminId(value === "unassigned" ? "" : value)
                }
              >
                <SelectTrigger id="admin-ticket-detail-assignee" className="min-h-11">
                  <SelectValue placeholder="بدون مسئول" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="unassigned">بدون مسئول</SelectItem>
                  {admins.map((admin) => (
                    <SelectItem key={admin._id} value={admin._id}>
                      {admin.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>
          <Button
            type="button"
            onClick={saveAdminChanges}
            disabled={pending}
            className="mt-4 min-h-11 gap-2 text-sm font-bold"
          >
            <Save size={16} />
            ذخیره تغییرات
          </Button>
        </Card>
      )}
      <Card className="gap-4 border-border p-3 shadow-sm sm:p-5">
        <h2 className="flex items-center gap-2 border-b border-border pb-4 font-bold text-foreground">
          <Clock3 size={18} className="text-primary" />
          گفت‌وگوی تیکت
        </h2>
        {messages.length === 0 ? (
          <p className="py-10 text-center text-sm text-muted-foreground">
            هنوز پیامی ثبت نشده است.
          </p>
        ) : (
        messages.map((message) => {
          const isOwnMessage = isAdmin
            ? message.senderRole === "ADMIN"
            : message.senderRole === "USER";
          return (
            <article
              key={message._id}
              className={`flex w-full ${isOwnMessage ? "justify-end" : "justify-start"}`}
            >
              <div className={`flex max-w-[92%] min-w-0 gap-2 rounded-xl border border-border p-3 sm:max-w-[80%] sm:gap-3 sm:p-4 ${isOwnMessage ? "flex-row-reverse bg-primary/10" : "bg-muted/60"}`}>
                <div
                  className={`flex size-9 shrink-0 items-center justify-center rounded-lg ${message.senderRole === "ADMIN" ? "bg-primary text-primary-foreground" : "bg-muted text-muted-foreground"}`}
                >
                  <UserRound size={17} />
                </div>
                <div className="min-w-0 flex-1">
                  <p className="mb-1 text-xs font-bold text-muted-foreground">
                    {message.senderRole === "ADMIN"
                      ? "\u067e\u0634\u062a\u06cc\u0628\u0627\u0646\u06cc \u0641\u0631\u0648\u0634\u06af\u0627\u0647"
                      : isAdmin
                        ? userName
                        : "\u0634\u0645\u0627"}
                  </p>
                  <p className="whitespace-pre-wrap wrap-break-word text-sm leading-7 text-foreground">
                    {message.body}
                  </p>
                  <p className="mt-2 flex items-center gap-1 text-[11px] text-muted-foreground">
                    <Clock3 size={12} />
                    {formatDate(message.createdAt)}
                  </p>
                </div>
              </div>
            </article>
          );
        })
        )}
      </Card>
      {pages > 1 && (
        <Card className="flex-row items-center justify-between gap-2 border-border px-3 py-2 text-sm shadow-sm sm:px-5">
          <Button
            type="button"
            variant="ghost"
            onClick={() => changePage(page - 1)}
            disabled={page <= 1 || pending}
            className="min-h-11 gap-1 px-2 text-muted-foreground"
          >
            <ChevronRight size={17} />
            قدیمی‌تر
          </Button>
          <span className="text-muted-foreground">
            صفحه {page} از {pages}
          </span>
          <Button
            type="button"
            variant="ghost"
            onClick={() => changePage(page + 1)}
            disabled={page >= pages || pending}
            className="min-h-11 gap-1 px-2 text-muted-foreground"
          >
            جدیدتر
            <ChevronLeft size={17} />
          </Button>
        </Card>
      )}
      {isAdmin && ticket.history && ticket.history.length > 0 && (
        <Card className="gap-0 border-border p-4 shadow-sm sm:p-5">
          <h2 className="mb-4 flex items-center gap-2 font-bold text-foreground">
            <History size={18} className="text-primary" />
            تاریخچه تغییرات
          </h2>
          <div className="space-y-3">
            {[...ticket.history].reverse().map((entry, index) => (
              <div
                key={`${entry.changedAt}-${index}`}
                className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-border bg-muted/50 p-3 text-sm"
              >
                <span className="font-medium text-foreground">
                  {historyLabels[entry.action]}
                </span>
                <span className="text-muted-foreground">
                  {formatHistoryValue(entry.action, entry.from, admins)} ← {" "}
                  {formatHistoryValue(entry.action, entry.to, admins)}
                </span>
                <span className="text-xs text-muted-foreground">
                  {formatDate(entry.changedAt)}
                </span>
              </div>
            ))}
          </div>
        </Card>
      )}
      {status !== "closed" ? (
        <Card className="gap-0 border-border p-4 shadow-sm sm:p-5">
          <Textarea
            value={body}
            onChange={(event) => setBody(event.target.value)}
            rows={4}
            maxLength={5000}
            placeholder="پاسخ خود را بنویسید..."
            className="min-h-28 resize-y"
          />
          <div className="mt-3 flex items-center justify-between gap-3">
            <span className="text-xs text-muted-foreground">حداکثر ۵۰۰۰ نویسه</span>
            <Button
              type="button"
              onClick={sendMessage}
              disabled={pending || !body.trim()}
              className="min-h-11 gap-2 text-sm font-bold"
            >
              {pending ? (
                <Loader2 size={17} className="animate-spin" />
              ) : (
                <Send size={17} />
              )}
              ارسال پاسخ
            </Button>
          </div>
          {notice && (
            <p className="mt-3 rounded-lg border border-primary/20 bg-primary/10 px-4 py-3 text-sm text-foreground">
              {notice}
            </p>
          )}
        </Card>
      ) : (
        <div className="flex items-center justify-center gap-2 rounded-lg border border-border bg-muted p-5 text-sm text-muted-foreground">
          <CheckCircle2 size={18} />
          این تیکت بسته شده است.
        </div>
      )}
    </section>
  );
}
