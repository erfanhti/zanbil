"use client";

import {
  getNotifications,
  markAllNotificationsRead,
  markNotificationRead,
} from "@/actions/notificationActions";
import { Bell, CheckCheck } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import toast from "react-hot-toast";
import { useEffect, useState, type MouseEvent } from "react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";

interface NotificationListProps {
  notifications: NotificationItem[];
  hasMore: boolean;
}

interface NotificationItem {
  _id: string;
  title: string;
  message: string;
  href: string;
  isRead: boolean;
  createdAt?: string;
}

export default function NotificationList({
  notifications,
  hasMore: initialHasMore,
}: NotificationListProps) {
  const router = useRouter();
  const [items, setItems] = useState(notifications);
  const [hasMore, setHasMore] = useState(initialHasMore);
  const [isLoadingMore, setIsLoadingMore] = useState(false);
  useEffect(() => {
    let mounted = true;
    let refreshGeneration = 0;
    const refreshLatest = () => {
      const generation = ++refreshGeneration;
      getNotifications().then((result) => {
        if (!mounted || generation !== refreshGeneration) return;
        setItems((current) => {
          const byId = new Map(current.map((item) => [item._id, item]));
          for (const item of result.notifications) byId.set(item._id, item);
          return [...byId.values()].sort((first, second) => {
            const dateDifference =
              new Date(second.createdAt ?? 0).getTime() -
              new Date(first.createdAt ?? 0).getTime();
            return dateDifference || second._id.localeCompare(first._id);
          });
        });
        setHasMore(result.hasMore);
      }).catch((error: unknown) => {
        console.error("Notification list refresh failed:", error);
      });
    };
    window.addEventListener("notifications:refresh", refreshLatest);
    return () => {
      mounted = false;
      window.removeEventListener("notifications:refresh", refreshLatest);
    };
  }, []);
  async function markAll() {
    try {
      const result = await markAllNotificationsRead();
      if (!result.success) {
        toast.error(result.message);
        return;
      }
      setItems((current) => current.map((item) => ({ ...item, isRead: true })));
      window.dispatchEvent(new Event("notifications:changed"));
    } catch {
      toast.error("خواندن اعلان‌ها انجام نشد. دوباره تلاش کنید.");
    }
  }
  async function markOne(id: string) {
    try {
      const result = await markNotificationRead(id);
      if (!result.success) {
        toast.error(result.message);
        return;
      }
      setItems((current) => current.map((item) => item._id === id ? { ...item, isRead: true } : item));
      window.dispatchEvent(new Event("notifications:changed"));
    } catch {
      toast.error("خواندن اعلان انجام نشد. دوباره تلاش کنید.");
    }
  }
  async function openNotification(
    event: MouseEvent<HTMLAnchorElement>,
    notification: NotificationItem,
  ) {
    if (
      event.button !== 0 ||
      event.metaKey ||
      event.ctrlKey ||
      event.shiftKey ||
      event.altKey
    ) {
      return;
    }
    event.preventDefault();
    if (!notification.isRead) await markOne(notification._id);
    router.push(notification.href);
  }
  async function loadMore() {
    const lastItem = items.at(-1);
    if (!lastItem?.createdAt) return;
    setIsLoadingMore(true);
    try {
      const result = await getNotifications({
        createdAt: lastItem.createdAt,
        id: lastItem._id,
      });
      setItems((current) => {
        const existingIds = new Set(current.map((item) => item._id));
        return [
          ...current,
          ...result.notifications.filter((item) => !existingIds.has(item._id)),
        ];
      });
      setHasMore(result.hasMore);
    } catch {
      toast.error("دریافت اعلان‌های قدیمی‌تر انجام نشد.");
    } finally {
      setIsLoadingMore(false);
    }
  }
  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <Card className="flex-row flex-wrap items-center justify-between gap-3 border-border p-4 shadow-sm sm:p-6">
        <h1 className="flex items-center gap-3 text-xl font-bold text-foreground">
          <span className="flex size-10 items-center justify-center rounded-lg bg-primary/10 text-primary">
            <Bell size={20} />
          </span>
          اعلان‌ها
        </h1>
        <Button
          type="button"
          onClick={markAll}
          variant="outline"
          className="min-h-11 gap-2 px-4 text-sm"
        >
          <CheckCheck size={16} />
          خواندن همه
        </Button>
      </Card>
      <div className="space-y-3">
        {items.length === 0 ? (
          <Card className="items-center gap-0 border-border py-16 text-center shadow-sm">
            <Bell className="mx-auto mb-3 text-muted-foreground" size={34} />
            <p className="text-sm text-muted-foreground">اعلانی وجود ندارد.</p>
          </Card>
        ) : (
          items.map((notification) => (
            <Link
              key={notification._id}
              href={notification.href}
              onClick={(event) => void openNotification(event, notification)}
              className={`block rounded-xl border p-4 shadow-sm transition-colors hover:border-primary/40 hover:bg-muted/60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring ${notification.isRead ? "border-border bg-card" : "border-primary/30 bg-primary/5"}`}
            >
              <div className="flex gap-3">
                <span
                  className={`mt-0.5 flex size-9 shrink-0 items-center justify-center rounded-lg ${notification.isRead ? "bg-muted text-muted-foreground" : "bg-primary text-primary-foreground"}`}
                >
                  <Bell size={17} />
                </span>
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <p className="min-w-0 wrap-anywhere font-bold text-foreground">
                      {notification.title}
                    </p>
                    {!notification.isRead && (
                      <span className="size-2 rounded-full bg-primary" />
                    )}
                  </div>
                  <p className="mt-1 wrap-anywhere text-sm leading-6 text-muted-foreground">
                    {notification.message}
                  </p>
                  {notification.createdAt && (
                    <p className="mt-2 text-xs text-muted-foreground">
                      {new Date(notification.createdAt).toLocaleString("fa-IR")}
                    </p>
                  )}
                </div>
              </div>
            </Link>
          ))
        )}
      </div>
      {hasMore && (
        <Button
          type="button"
          onClick={loadMore}
          disabled={isLoadingMore}
          variant="outline"
          className="min-h-11 w-full text-sm font-medium"
        >
          {isLoadingMore ? "در حال دریافت..." : "نمایش اعلان‌های قدیمی‌تر"}
        </Button>
      )}
    </div>
  );
}
