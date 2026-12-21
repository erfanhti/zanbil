"use client";

import { getNotifications } from "@/actions/notificationActions";
import { e2p } from "@/utils/replaceNumbers";
import { Bell } from "lucide-react";
import Link from "next/link";
import { useEffect, useState } from "react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";

interface NotificationBellProps {
  isAdmin?: boolean;
}

export default function NotificationBell({ isAdmin = false }: NotificationBellProps) {
  const [count, setCount] = useState(0);
  useEffect(() => {
    let mounted = true;
    let refreshGeneration = 0;
    const refreshCount = () => {
      const generation = ++refreshGeneration;
      getNotifications().then((result) => {
        if (mounted && generation === refreshGeneration) {
          setCount(result.unreadCount);
        }
      }).catch((error: unknown) => {
        console.error("Notification count refresh failed:", error);
      });
    };
    const refreshLatestNotifications = () => {
      window.dispatchEvent(new Event("notifications:refresh"));
    };
    refreshCount();
    const source = new EventSource("/api/notifications/stream");
    source.addEventListener("open", () => {
      refreshCount();
      refreshLatestNotifications();
    });
    source.addEventListener("notification", () => {
      refreshCount();
      refreshLatestNotifications();
    });
    window.addEventListener("notifications:changed", refreshCount);
    return () => {
      mounted = false;
      window.removeEventListener("notifications:changed", refreshCount);
      source.close();
    };
  }, []);
  return (
    <Button
      asChild
      variant="outline"
      size="icon"
      className="relative size-11 rounded-lg border-border bg-muted/40 text-muted-foreground shadow-none transition-colors hover:bg-accent hover:text-accent-foreground"
    >
      <Link
        href={isAdmin ? "/panel/notifications" : "/dashboard/notifications"}
        aria-label="اعلان‌ها"
      >
        <Bell className="size-5" strokeWidth={1.5} />
        {count > 0 && (
          <Badge
            variant="destructive"
            className="absolute -right-1 -top-1 min-w-5 px-1 text-center text-[12px] leading-5"
          >
            {count > 99 ? "۹۹+" : e2p(count)}
          </Badge>
        )}
      </Link>
    </Button>
  );
}
