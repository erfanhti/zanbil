"use client";

import { Search, X } from "lucide-react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

interface AdminUser {
  _id: string;
  name: string;
  email: string;
}

export default function AdminTicketFilters({
  admins,
}: {
  admins: AdminUser[];
}) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const [search, setSearch] = useState(searchParams.get("search") ?? "");

  function update(key: string, value: string) {
    const params = new URLSearchParams(searchParams.toString());
    value ? params.set(key, value) : params.delete(key);
    params.delete("page");
    router.replace(`${pathname}?${params.toString()}`, { scroll: false });
  }

  function submitSearch() {
    update("search", search.trim());
  }

  function clear() {
    setSearch("");
    router.replace(pathname, { scroll: false });
  }

  return (
    <Card className="mb-4 gap-0 border-border bg-muted/30 p-3 shadow-sm sm:p-4">
      <div className="space-y-2">
        <div className="flex min-w-0 gap-2">
          <div className="relative min-w-0 flex-1">
            <Search className="pointer-events-none absolute inset-y-0 right-3 my-auto size-4 text-muted-foreground" />
            <Input
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              onKeyDown={(event) => event.key === "Enter" && submitSearch()}
              placeholder="جست‌وجو با شماره، موضوع یا دسته‌بندی"
              aria-label="جست‌وجو با شماره، موضوع یا دسته‌بندی"
              className="min-h-11 pe-10 pr-10"
            />
          </div>
          <Button
            type="button"
            onClick={submitSearch}
            className="size-11 shrink-0 gap-2 px-3 text-sm font-bold sm:w-auto sm:px-4"
          >
            <Search size={16} />
            <span className="hidden sm:inline">جست‌وجو</span>
            <span className="sr-only sm:hidden">جست‌وجو</span>
          </Button>
        </div>

        <div className="grid min-w-0 grid-cols-2 gap-2 sm:grid-cols-4 xl:grid-cols-3">
          <div className="min-w-0">
            <Select
              value={searchParams.get("status") ?? "all"}
              onValueChange={(value) => update("status", value === "all" ? "" : value)}
            >
              <SelectTrigger id="admin-ticket-status" aria-label="فیلتر وضعیت" className="min-h-11">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">همه وضعیت‌ها</SelectItem>
                <SelectItem value="open">باز</SelectItem>
                <SelectItem value="pending">در انتظار بررسی</SelectItem>
                <SelectItem value="answered">پاسخ داده شده</SelectItem>
                <SelectItem value="closed">بسته شده</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div className="min-w-0">
            <Select
              value={searchParams.get("priority") ?? "all"}
              onValueChange={(value) => update("priority", value === "all" ? "" : value)}
            >
              <SelectTrigger id="admin-ticket-priority" aria-label="فیلتر اولویت" className="min-h-11">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">همه اولویت‌ها</SelectItem>
                <SelectItem value="low">کم</SelectItem>
                <SelectItem value="normal">عادی</SelectItem>
                <SelectItem value="high">زیاد</SelectItem>
                <SelectItem value="urgent">فوری</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div className="col-span-2 min-w-0 sm:col-span-2 xl:col-span-1">
            <Select
              value={searchParams.get("assignedAdminId") ?? "all"}
              onValueChange={(value) => update("assignedAdminId", value === "all" ? "" : value)}
            >
              <SelectTrigger id="admin-ticket-assignee" aria-label="فیلتر مسئول" className="min-h-11">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">همه مسئولان</SelectItem>
                <SelectItem value="unassigned">بدون مسئول</SelectItem>
                {admins.map((admin) => (
                  <SelectItem key={admin._id} value={admin._id}>
                    {admin.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          {(search || searchParams.toString()) && (
            <Button
              type="button"
              onClick={clear}
              variant="outline"
              className="col-span-2 min-h-11 gap-2 border-destructive/30 text-sm text-destructive hover:border-destructive/50 hover:bg-destructive/10 hover:text-destructive sm:col-span-1"
            >
              <X className="size-4" />
              پاک کردن فیلترها
            </Button>
          )}
        </div>
      </div>
    </Card>
  );
}
