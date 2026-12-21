"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import ThemeHandler from "../elements/ThemeHandler";
import SignOutButton from "../elements/SignOutButton";
import type { LucideIcon } from "lucide-react";
import {
  LayoutDashboard,
  ShoppingBag,
  User,
  Heart,
  Menu,
  X,
  Store,
  MapPin,
  Wallet,
  MessageSquare,
  UserStar,
  Bell,
  PanelRightClose,
  PanelRightOpen,
} from "lucide-react";
import NotificationBell from "@/components/modules/notifications/NotificationBell";
import { Button } from "@/components/ui/button";

interface NavItem {
  href: string;
  label: string;
  icon: LucideIcon;
  exact?: boolean;
}

interface DashboardUser {
  name: string;
  email: string;
  createdAt: string;
  role: "USER" | "ADMIN";
}

interface UserDashboardLayoutProps {
  children: React.ReactNode;
  user: DashboardUser | null;
}

const navItems: NavItem[] = [
  { href: "/dashboard", label: "داشبورد", icon: LayoutDashboard, exact: true },
  { href: "/dashboard/orders", label: "سفارشات من", icon: ShoppingBag },
  { href: "/dashboard/wallet", label: "کیف پول", icon: Wallet },
  { href: "/dashboard/address", label: "آدرس های من", icon: MapPin },
  { href: "/dashboard/profile", label: "ویرایش پروفایل", icon: User },
  { href: "/dashboard/favorites", label: "علاقه‌مندی‌ها", icon: Heart },
  {
    href: "/dashboard/tickets",
    label: "تیکت‌های پشتیبانی",
    icon: MessageSquare,
  },
  { href: "/dashboard/notifications", label: "اعلان‌ها", icon: Bell },
];

export default function UserDashboardLayout({
  children,
  user,
}: UserDashboardLayoutProps) {
  const pathname = usePathname();
  const [isOpenMenu, setIsOpenMenu] = useState(false);
  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState(false);

  useEffect(() => {
    if (!isOpenMenu) return;

    const previousBodyOverflow = document.body.style.overflow;
    const previousRootOverflow = document.documentElement.style.overflow;

    document.body.style.overflow = "hidden";
    document.documentElement.style.overflow = "hidden";

    return () => {
      document.body.style.overflow = previousBodyOverflow;
      document.documentElement.style.overflow = previousRootOverflow;
    };
  }, [isOpenMenu]);

  const isActive = (item: NavItem): boolean => {
    if (item.exact) return pathname === item.href;
    return pathname.startsWith(item.href);
  };

  const activeClass = (item: NavItem): string =>
    isActive(item)
      ? "bg-primary text-primary-foreground shadow-sm"
      : "text-muted-foreground hover:bg-muted hover:text-foreground";

  const closeMenu = () => setIsOpenMenu(false);

  return (
    <div className="relative min-h-screen flex flex-col">
      {/* Header */}
      <header className="sticky top-0 z-50 flex h-20 w-full items-center justify-between border-b border-border bg-background/95 px-4 shadow-sm backdrop-blur supports-backdrop-filter:bg-background/90 md:fixed md:px-6">
        <div>
          <Link
            href="/dashboard"
            className="flex items-center justify-center gap-2 text-primary font-bold text-2xl md:text-3xl tracking-tight"
          >
            <User
              className="text-primary"
              size={28}
              strokeWidth={2.8}
            />
            پنل کاربری
          </Link>
        </div>

        <div className="hidden md:flex gap-4 items-center">
          <NotificationBell />
          <ThemeHandler />
          <SignOutButton />
        </div>

        <div className="flex items-center gap-2 md:hidden">
          <NotificationBell />
          <Button
            type="button"
            variant="outline"
            size="icon-sm"
            className="size-11 rounded-lg border-border bg-muted/40 text-muted-foreground shadow-none transition-colors hover:bg-accent hover:text-accent-foreground"
            onClick={() => setIsOpenMenu(!isOpenMenu)}
            aria-label={isOpenMenu ? "بستن منو" : "بازکردن منو"}
            aria-expanded={isOpenMenu}
          >
            {isOpenMenu ? <X className="size-5" /> : <Menu className="size-5" />}
          </Button>
        </div>
      </header>

      <div className="md:flex md:pt-20 md:h-screen md:overflow-hidden">
        {/* Mobile Overlay */}
        {isOpenMenu && (
          <div
            className="fixed inset-0 z-50 bg-black/40 backdrop-blur-sm md:hidden"
            onClick={closeMenu}
          />
        )}

        {/* Sidebar */}
        <aside
          className={`
            fixed inset-y-0 right-0 z-60 flex h-full w-[min(18rem,85vw)] shrink-0 flex-col gap-2 border-e border-border bg-card p-4 text-card-foreground shadow-xl transition-[transform,width] duration-300 ease-in-out
            md:relative md:inset-auto md:z-auto
            ${isSidebarCollapsed ? "md:w-20" : "md:w-72"}
            ${isOpenMenu ? "translate-x-0" : "translate-x-full md:translate-x-0"}`}
        >
          <div className={`mb-2 flex items-center justify-between px-4 pt-4 text-sm font-bold tracking-widest text-muted-foreground ${isSidebarCollapsed ? "md:justify-center md:px-0" : ""}`}>
            <span className={isSidebarCollapsed ? "md:sr-only" : ""}>منوی کاربری</span>
            <Button
              type="button"
              variant="outline"
              size="icon-sm"
              className="hidden size-11 rounded-lg border-border bg-muted/40 text-muted-foreground shadow-none transition-colors hover:bg-accent hover:text-accent-foreground md:inline-flex"
              onClick={() => setIsSidebarCollapsed((collapsed) => !collapsed)}
              aria-label={isSidebarCollapsed ? "باز کردن سایدبار پنل کاربری" : "جمع کردن سایدبار پنل کاربری"}
              aria-expanded={!isSidebarCollapsed}
              title={isSidebarCollapsed ? "باز کردن سایدبار" : "جمع کردن سایدبار"}
            >
              {isSidebarCollapsed ? <PanelRightOpen /> : <PanelRightClose />}
            </Button>
            <Button
              type="button"
              variant="ghost"
              size="icon-sm"
              className="size-11 rounded-lg border-border bg-muted/40 text-muted-foreground shadow-none transition-colors hover:bg-accent hover:text-accent-foreground md:hidden"
              onClick={closeMenu}
              aria-label="بستن منو"
            >
              <X aria-hidden="true" className="size-5" />
            </Button>
          </div>

          <nav className="flex flex-col gap-1.5 font-medium text-sm">
            {navItems.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                onClick={closeMenu}
                title={item.label}
                aria-label={item.label}
                className={`flex min-h-11 items-center gap-3 rounded-lg px-3 py-2 transition-colors duration-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background motion-reduce:transition-none ${activeClass(item)} ${isSidebarCollapsed ? "md:justify-center md:gap-0 md:px-0" : ""}`}
              >
                <item.icon className="size-5 shrink-0" />
                <span className={isSidebarCollapsed ? "md:sr-only" : ""}>{item.label}</span>
              </Link>
            ))}
          </nav>

          <div className="mt-4 border-t border-border pt-4">
            <p className={`mb-2 px-3 text-xs font-bold text-muted-foreground ${isSidebarCollapsed ? "md:sr-only" : ""}`}>
              دسترسی سریع
            </p>
            <nav className="flex flex-col gap-1.5 font-medium text-sm">
              <Link
                href="/"
                onClick={closeMenu}
                title="فروشگاه"
                aria-label="فروشگاه"
                className={`flex min-h-11 items-center gap-3 rounded-lg px-3 py-2 text-muted-foreground transition-colors duration-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background hover:bg-muted hover:text-foreground motion-reduce:transition-none ${isSidebarCollapsed ? "md:justify-center md:gap-0 md:px-0" : ""}`}
              >
                <Store className="size-5 shrink-0" />
                <span className={isSidebarCollapsed ? "md:sr-only" : ""}>فروشگاه</span>
              </Link>
              {user?.role === "ADMIN" && (
                <Link
                  href="/panel"
                  onClick={closeMenu}
                  title="پنل ادمین"
                  aria-label="پنل ادمین"
                  className={`flex min-h-11 items-center gap-3 rounded-lg px-3 py-2 text-muted-foreground transition-colors duration-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background hover:bg-muted hover:text-foreground motion-reduce:transition-none ${isSidebarCollapsed ? "md:justify-center md:gap-0 md:px-0" : ""}`}
                >
                  <UserStar className="size-5 shrink-0" />
                  <span className={isSidebarCollapsed ? "md:sr-only" : ""}>پنل ادمین</span>
                </Link>
              )}
            </nav>
          </div>

          {/* Footer */}
          <div className="mt-auto">
            <div className="mb-4 md:hidden flex justify-between">
              <SignOutButton />
              <ThemeHandler />
            </div>
            {user && (
              <div className={`max-md:hidden rounded-xl border border-dashed border-border bg-muted/40 p-4 ${isSidebarCollapsed ? "md:flex md:justify-center md:p-2" : ""}`} title={isSidebarCollapsed ? `خوش آمدی ${user.name}` : undefined}>
                {isSidebarCollapsed && (
                  <User className="hidden size-5 text-primary md:block" aria-hidden="true" />
                )}
                <div className={isSidebarCollapsed ? "md:hidden" : ""}>
                <p className="text-center text-sm leading-relaxed text-muted-foreground">
                  خوش اومدی{" "}
                  <b className="text-primary">{user.name}</b>
                </p>
                <p className="truncate text-center text-xs text-muted-foreground">
                  {user.email}
                </p>
                </div>
              </div>
            )}
          </div>
        </aside>

        {/* Main Content */}
        <main className="min-w-0 p-4 md:flex-1 md:overflow-y-auto md:p-6">
          <div className="max-w-full mx-auto">{children}</div>
        </main>
      </div>
    </div>
  );
}
