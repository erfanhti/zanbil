"use client";

import { usePathname, useRouter, useSearchParams } from "next/navigation";
import ConfirmModal from "@/components/modules/modals/ConfirmModal";
import EditUserModal from "@/components/modules/modals/EditUserModal";
import EditUserWalletModal from "@/components/modules/modals/EditUserWalletModal";
import Pagination from "@/components/modules/Pagination";
import SearchInput from "@/components/modules/adminPanel/SearchInput";
import { e2p } from "@/utils/replaceNumbers";
import type { IUser } from "@/models/User";
import {
  FileSearchCorner,
  MoreHorizontal,
  SquarePen,
  Trash2,
  Wallet,
} from "lucide-react";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Popover,
  PopoverContent,
  PopoverHeader,
  PopoverTitle,
  PopoverTrigger,
} from "@/components/ui/popover";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

interface UsersPageProps {
  users: IUser[];
  currentPage: number;
  totalPages: number;
  totalUsers: number;
}

const roleFilters = [
  { value: "", label: "همه" },
  { value: "ADMIN", label: "ادمین‌ها" },
  { value: "USER", label: "کاربران عادی" },
] as const;

function UsersPage({
  users,
  currentPage = 1,
  totalPages = 1,
  totalUsers = 0,
}: UsersPageProps) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const walletUserId = searchParams.get("walletUserId");
  const editUserId = searchParams.get("editUserId");
  const role = searchParams.get("role") ?? "";

  const updateParam = (key: string, value: string) => {
    const params = new URLSearchParams(searchParams.toString());
    if (value) params.set(key, value);
    else params.delete(key);
    params.delete("page");
    router.replace(`${pathname}?${params.toString()}`, { scroll: false });
  };

  const deleteUserHandler = (id: string) => {
    const params = new URLSearchParams(window.location.search);
    params.set("deleteId", id);
    router.replace(`${pathname}?${params.toString()}`, { scroll: false });
  };

  const editUserHandler = (id: string) => {
    const params = new URLSearchParams(window.location.search);
    params.set("editUserId", id);
    router.replace(`${pathname}?${params.toString()}`, { scroll: false });
  };

  const editWalletHandler = (id: string) => {
    const params = new URLSearchParams(window.location.search);
    params.set("walletUserId", id);
    router.replace(`${pathname}?${params.toString()}`, { scroll: false });
  };

  const renderActions = (user: IUser) => (
    <>
      <Button
        type="button"
        size="icon-sm"
        variant="ghost"
        className="text-success hover:bg-success/10 hover:text-success"
        onClick={() => editWalletHandler(user._id)}
        title="مدیریت کیف پول"
        aria-label={`مدیریت کیف پول ${user.name}`}
      >
        <Wallet />
      </Button>
      <Button
        type="button"
        size="icon-sm"
        variant="ghost"
        className="text-primary hover:bg-primary/10 hover:text-primary"
        onClick={() => editUserHandler(user._id)}
        title="ویرایش کاربر"
        aria-label={`ویرایش کاربر ${user.name}`}
      >
        <SquarePen />
      </Button>
      <Button
        type="button"
        size="icon-sm"
        variant="ghost"
        className="text-destructive hover:bg-destructive/10 hover:text-destructive"
        onClick={() => deleteUserHandler(user._id)}
        title="حذف کاربر"
        aria-label={`حذف کاربر ${user.name}`}
      >
        <Trash2 />
      </Button>
    </>
  );

  return (
    <div className="space-y-4">
      <SearchInput placeholder="جست‌وجوی نام یا ایمیل کاربر..." />
      <Card className="gap-0 overflow-hidden border-border p-0 shadow-sm">
        <CardHeader className="flex flex-col gap-3 border-b border-border bg-muted/30 p-4 sm:flex-row sm:items-center sm:justify-between sm:p-5">
          <CardTitle className="flex items-center gap-2 text-base font-bold text-foreground">
            <span className="h-6 w-2 rounded-full bg-brand-accent" />
            فهرست کاربران
          </CardTitle>
          <Badge variant="muted" className="h-8 px-3">
            تعداد کل: {e2p(totalUsers)} نفر
          </Badge>
        </CardHeader>

        <CardContent className="gap-0 p-0">
          <div className="flex flex-wrap gap-2 border-b border-border p-4">
            {roleFilters.map((item) => {
              const active = role === item.value;
              return (
                <Button
                  key={item.value || "all"}
                  type="button"
                  size="sm"
                  variant={active ? "default" : "outline"}
                  aria-pressed={active}
                  onClick={() => updateParam("role", item.value)}
                >
                  {item.label}
                </Button>
              );
            })}
          </div>

          <div className="hidden overflow-x-auto md:block">
            <Table className="text-right">
              <TableHeader className="bg-muted/50">
                <TableRow className="hover:bg-transparent">
                  <TableHead className="w-12 text-center">#</TableHead>
                  <TableHead>نام کاربر</TableHead>
                  <TableHead>ایمیل</TableHead>
                  <TableHead>تاریخ ثبت‌نام</TableHead>
                  <TableHead>نقش</TableHead>
                  <TableHead className="text-center">عملیات</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {users.map((user, index) => (
                  <TableRow key={user._id} className="[&_td]:py-3">
                    <TableCell className="text-center text-muted-foreground">
                      {e2p(index + 1 + (currentPage - 1) * 10)}
                    </TableCell>
                    <TableCell className="font-semibold text-foreground">
                      {user.name}
                    </TableCell>
                    <TableCell dir="ltr" className="text-right text-muted-foreground">
                      {user.email}
                    </TableCell>
                    <TableCell className="text-muted-foreground">
                      {e2p(new Date(user.createdAt).toLocaleDateString("fa-IR"))}
                    </TableCell>
                    <TableCell>
                      <Badge variant={user.role === "ADMIN" ? "info" : "success"}>
                        {user.role === "ADMIN" ? "مدیر کل (ادمین)" : "کاربر عادی"}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center justify-center gap-1">
                        {renderActions(user)}
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>

          <div className="divide-y divide-border md:hidden">
            {users.map((user, index) => (
              <article key={user._id} className="space-y-3 p-4">
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <p className="font-semibold text-foreground">{user.name}</p>
                    <p className="mt-1 text-xs text-muted-foreground">
                      ردیف {e2p(index + 1 + (currentPage - 1) * 10)}
                    </p>
                  </div>
                  <Badge variant={user.role === "ADMIN" ? "info" : "success"}>
                    {user.role === "ADMIN" ? "ادمین" : "کاربر عادی"}
                  </Badge>
                </div>

                <div className="flex items-center justify-end gap-2 border-t border-border pt-3">
                  <Popover>
                    <PopoverTrigger asChild>
                      <Button type="button" size="sm" variant="outline" className="min-h-11">
                        <FileSearchCorner className="size-4" />
                        جزئیات
                      </Button>
                    </PopoverTrigger>
                    <PopoverContent align="end" className="w-[min(20rem,calc(100vw-2rem))]">
                      <PopoverHeader>
                        <PopoverTitle>جزئیات کاربر</PopoverTitle>
                      </PopoverHeader>
                      <div className="grid gap-3 text-sm">
                        <UserDetail label="ایمیل" value={user.email ?? "—"} dir="ltr" />
                        <UserDetail
                          label="تاریخ ثبت‌نام"
                          value={
                            user.createdAt
                              ? e2p(new Date(user.createdAt).toLocaleDateString("fa-IR")) ?? "—"
                              : "—"
                          }
                        />
                        <UserDetail
                          label="نقش کاربری"
                          value={user.role === "ADMIN" ? "مدیر کل (ادمین)" : "کاربر عادی"}
                        />
                      </div>
                    </PopoverContent>
                  </Popover>

                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <Button
                        type="button"
                        size="icon"
                        variant="outline"
                        className="size-11"
                        aria-label={`عملیات کاربر ${user.name}`}
                      >
                        <MoreHorizontal className="size-4" />
                      </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end">
                      <DropdownMenuItem onSelect={() => editWalletHandler(user._id)}>
                        <Wallet className="size-4 text-success" />
                        مدیریت کیف پول
                      </DropdownMenuItem>
                      <DropdownMenuItem onSelect={() => editUserHandler(user._id)}>
                        <SquarePen className="size-4 text-primary" />
                        ویرایش کاربر
                      </DropdownMenuItem>
                      <DropdownMenuSeparator />
                      <DropdownMenuItem
                        variant="destructive"
                        onSelect={() => deleteUserHandler(user._id)}
                      >
                        <Trash2 className="size-4" />
                        حذف کاربر
                      </DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>
                </div>

              </article>
            ))}
          </div>

          {users.length === 0 && (
            <Alert variant="default" className="m-4 justify-items-center text-center">
              <AlertDescription>کاربری برای نمایش پیدا نشد.</AlertDescription>
            </Alert>
          )}
          {totalPages > 1 && (
            <Pagination currentPage={currentPage} totalPages={totalPages} />
          )}
        </CardContent>
      </Card>

      {users.map((user) => (
        <div key={`user-modal-${user._id}`}>
          {walletUserId === user._id && (
            <EditUserWalletModal userId={user._id} userName={user.name} />
          )}
          {editUserId === user._id && (
            <EditUserModal
              userId={user._id}
              name={user.name}
              email={user.email}
              role={user.role}
            />
          )}
        </div>
      ))}
      <ConfirmModal actionType="user" />
    </div>
  );
}

interface UserDetailProps {
  label: string;
  value: string;
  dir?: "ltr" | "rtl";
}

function UserDetail({ label, value, dir = "rtl" }: UserDetailProps) {
  return (
    <div className="flex items-start justify-between gap-3">
      <span className="shrink-0 text-muted-foreground">{label}</span>
      <span dir={dir} className="text-left font-medium text-foreground">
        {value}
      </span>
    </div>
  );
}

export default UsersPage;
