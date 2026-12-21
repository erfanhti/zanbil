"use client";

import Link from "next/link";
import { ReactNode, useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import ThemeHandler from "../elements/ThemeHandler";
import SignOutButton from "../elements/SignOutButton";
import type { LucideIcon } from "lucide-react";
import {
  Home,
  PlusCircle,
  Layers,
  Grid,
  Users,
  Menu,
  X,
  Percent,
  ShoppingBag,
  Truck,
  MessageSquare,
  MessageCircle,
  Store,
  UserIcon,
  Bell,
  UserStar,
  UserRoundCog,
  ChevronDown,
  PanelRightClose,
  PanelRightOpen,
} from "lucide-react";
import NotificationBell from "@/components/modules/notifications/NotificationBell";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";

interface NavItem {
  href: string;
  label: string;
  icon: LucideIcon;
  exact?: boolean;
}

interface NavGroup {
  id: string;
  label: string;
  icon: LucideIcon;
  items: NavItem[];
}

interface PanelAdminLayoutProps {
  children: ReactNode;
}

const navGroups: NavGroup[] = [
  {
    id: "overview",
    label: "نمای کلی",
    icon: Home,
    items: [
      { href: "/panel", label: "داشبورد", icon: Home, exact: true },
      { href: "/panel/notifications", label: "اعلان‌ها", icon: Bell },
    ],
  },
  {
    id: "sales",
    label: "فروش و سفارش‌ها",
    icon: ShoppingBag,
    items: [
      { href: "/panel/orders", label: "مدیریت سفارشات", icon: ShoppingBag },
      { href: "/panel/coupons", label: "مدیریت کد های تخفیف", icon: Percent },
      {
        href: "/panel/shippingMethods",
        label: "مدیریت روش های ارسال ",
        icon: Truck,
      },
    ],
  },
  {
    id: "catalog",
    label: "محصولات و دسته‌بندی‌ها",
    icon: Layers,
    items: [
      { href: "/panel/products", label: "لیست محصولات", icon: Layers },
      { href: "/panel/products/add", label: "افزودن محصول", icon: PlusCircle },
      { href: "/panel/category", label: "مدیریت دسته‌بندی‌ها", icon: Grid },
    ],
  },
];

const standaloneNavItems: NavItem[] = [
  { href: "/panel/users", label: "مدیریت کاربرها", icon: Users },
  { href: "/panel/tickets", label: "مدیریت تیکت‌ها", icon: MessageSquare },
  { href: "/panel/reviews", label: "مدیریت کامنت ها", icon: MessageCircle },
  { href: "/panel/profile", label: "مشخصات ادمین", icon: UserRoundCog },
];

function PanelAdminLayout({ children }: PanelAdminLayoutProps) {
  const pathname = usePathname();
  const [isOpenMenu, setIsOpenMenu] = useState(false);
  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState(false);
  const [openGroupIds, setOpenGroupIds] = useState<string[]>([]);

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
    if (item.href === "/panel/products") {
      return (
        pathname === item.href ||
        (pathname.startsWith(`${item.href}/`) &&
          pathname !== "/panel/products/add" &&
          !pathname.startsWith("/panel/products/add/"))
      );
    }
    if (item.exact) return pathname === item.href;
    return pathname === item.href || pathname.startsWith(`${item.href}/`);
  };

  const activeGroupId = navGroups.find((group) =>
    group.items.some(isActive),
  )?.id;

  useEffect(() => {
    setOpenGroupIds(activeGroupId ? [activeGroupId] : []);
  }, [activeGroupId]);

  const activeClass = (item: NavItem): string =>
    isActive(item)
      ? "bg-primary text-primary-foreground shadow-sm"
      : "text-muted-foreground hover:bg-accent hover:text-accent-foreground";

  const closeMenu = () => setIsOpenMenu(false);

  return (
    <div className="relative flex min-h-screen flex-col bg-background text-foreground">
      {/* Header */}
      <header className="sticky top-0 z-50 flex h-16 w-full items-center justify-between border-b border-border bg-background/95 px-4 shadow-sm backdrop-blur-md sm:px-6 md:fixed md:h-20">
        <div>
          <Link
            href="/panel"
            className="flex items-center gap-2 text-primary font-bold text-xl tracking-tight sm:text-2xl"
          >
            <UserStar
              className="size-6 text-primary sm:size-7"
              strokeWidth={2.5}
            />
            پنل ادمین
          </Link>
        </div>

        <div className="hidden items-center gap-3 md:flex">
          <NotificationBell isAdmin />
          <ThemeHandler />
          <SignOutButton />
        </div>

        <div className="flex items-center gap-2 md:hidden">
          <NotificationBell isAdmin />
          <Button
            type="button"
            variant="outline"
            size="lg"
            onClick={() => setIsOpenMenu(!isOpenMenu)}
            aria-label={isOpenMenu ? "بستن منوی پنل" : "باز کردن منوی پنل"}
            aria-expanded={isOpenMenu}
            aria-controls="admin-panel-navigation"
            className="size-11 rounded-lg border-border text-foreground shadow-sm hover:bg-muted hover:text-foreground"
          >
            {isOpenMenu ? (
              <X className="size-5" />
            ) : (
              <Menu className="size-5" />
            )}
          </Button>
        </div>
      </header>

      <div className="md:flex md:h-screen md:overflow-hidden md:pt-20">
        {/* Mobile Overlay */}
        {isOpenMenu && (
          <div
            className="fixed inset-0 z-50 bg-black/40 backdrop-blur-sm md:hidden"
            onClick={closeMenu}
          />
        )}
        {/* Sidebar - Desktop + Mobile Drawer */}
        <aside
          id="admin-panel-navigation"
          className={`fixed inset-y-0 right-0 z-60 flex h-full w-[min(18rem,calc(100vw-2.5rem))] flex-col gap-2 overflow-y-auto border-s border-border bg-card p-3 shadow-xl transition-[transform,width] duration-300 ease-in-out md:static md:z-auto md:translate-x-0 md:shadow-none ${isSidebarCollapsed ? "md:w-20" : "md:w-72"} ${isOpenMenu ? "translate-x-0" : "translate-x-full"}`}
        >
          {/* Close Button - Mobile */}
          <div
            className={`mb-2 flex items-center justify-between px-3 pt-3 text-sm font-bold text-muted-foreground ${isSidebarCollapsed ? "md:justify-center md:px-0" : ""}`}
          >
            <span className={isSidebarCollapsed ? "md:sr-only" : ""}>
              منوی ادمین
            </span>
            <Button
              type="button"
              variant="outline"
              size="lg"
              className="hidden size-11 rounded-lg border-border bg-muted/40 text-muted-foreground shadow-none transition-colors hover:bg-accent hover:text-accent-foreground md:inline-flex"
              onClick={() => setIsSidebarCollapsed((collapsed) => !collapsed)}
              aria-label={
                isSidebarCollapsed
                  ? "باز کردن سایدبار پنل ادمین"
                  : "جمع کردن سایدبار پنل ادمین"
              }
              aria-expanded={!isSidebarCollapsed}
              title={
                isSidebarCollapsed ? "باز کردن سایدبار" : "جمع کردن سایدبار"
              }
            >
              {isSidebarCollapsed ? <PanelRightOpen /> : <PanelRightClose />}
            </Button>
            <Button
              type="button"
              variant="ghost"
              size="icon-sm"
              className="size-10 md:hidden"
              onClick={closeMenu}
              aria-label="بستن منو"
            >
              <X aria-hidden="true" className="size-5" />
            </Button>
          </div>
          <nav
            className="flex flex-col gap-1.5 text-sm font-medium"
            aria-label="دسترسی‌های پنل"
          >
            {navGroups.map((group) => {
              const isOpen = openGroupIds.includes(group.id);
              const hasActiveItem = group.items.some(isActive);

              return (
                <section key={group.id} className="rounded-xl">
                  <button
                    type="button"
                    aria-expanded={isOpen}
                    aria-controls={`panel-nav-${group.id}`}
                    onClick={() =>
                      setOpenGroupIds((current) =>
                        isOpen
                          ? current.filter((id) => id !== group.id)
                          : [...current, group.id],
                      )
                    }
                    className={`mb-1 flex gap-3 min-h-11 w-full items-center justify-start rounded-lg px-3 py-2.5 text-right transition-colors ${isSidebarCollapsed ? "md:justify-center md:px-0" : ""} ${
                      hasActiveItem
                        ? "bg-primary/10 text-primary"
                        : "text-muted-foreground hover:bg-muted hover:text-foreground"
                    }`}
                    aria-label={group.label}
                    title={group.label}
                  >
                    <group.icon
                      className="size-5 shrink-0"
                      aria-hidden="true"
                    />
                    <span
                      className={`flex-1 text-right ${isSidebarCollapsed ? "md:sr-only" : ""}`}
                    >
                      {group.label}
                    </span>
                    <ChevronDown
                      aria-hidden="true"
                      className={`ms-auto size-4 transition-transform ${isOpen ? "rotate-180" : ""} ${isSidebarCollapsed ? "md:hidden" : ""}`}
                    />
                  </button>
                  {isOpen && (
                    <div
                      id={`panel-nav-${group.id}`}
                      className="flex flex-col gap-1 pr-2"
                    >
                      {group.items.map((item) => (
                        <Link
                          key={item.href}
                          href={item.href}
                          onClick={closeMenu}
                          aria-current={isActive(item) ? "page" : undefined}
                          title={item.label}
                          aria-label={item.label}
                          className={`flex min-h-11 items-center gap-3 rounded-lg px-3 py-2.5 transition-colors ${activeClass(item)} ${isSidebarCollapsed ? "md:justify-center md:gap-0 md:px-0" : ""}`}
                        >
                          <item.icon className="size-5 shrink-0" />
                          <span
                            className={isSidebarCollapsed ? "md:sr-only" : ""}
                          >
                            {item.label}
                          </span>
                        </Link>
                      ))}
                    </div>
                  )}
                </section>
              );
            })}
            <div aria-hidden="true" className="my-2 border-t border-border" />
            {standaloneNavItems.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                onClick={closeMenu}
                aria-current={isActive(item) ? "page" : undefined}
                title={item.label}
                aria-label={item.label}
                className={`flex min-h-11 items-center gap-3 rounded-lg px-3 py-2.5 transition-colors ${activeClass(item)} ${isSidebarCollapsed ? "md:justify-center md:gap-0 md:px-0" : ""}`}
              >
                <item.icon className="size-5 shrink-0" />
                <span className={isSidebarCollapsed ? "md:sr-only" : ""}>
                  {item.label}
                </span>
              </Link>
            ))}
          </nav>

          <div className="mt-4 border-t border-border pt-4">
            <p
              className={`mb-2 px-3 text-xs font-bold text-muted-foreground ${isSidebarCollapsed ? "md:sr-only" : ""}`}
            >
              دسترسی سریع
            </p>
            <nav className="flex flex-col gap-1.5 font-medium text-sm">
              <Link
                href="/"
                onClick={closeMenu}
                title="فروشگاه"
                aria-label="فروشگاه"
                className={`flex min-h-11 items-center gap-3 rounded-lg px-3 py-2.5 text-muted-foreground transition-colors hover:bg-muted hover:text-foreground ${isSidebarCollapsed ? "md:justify-center md:gap-0 md:px-0" : ""}`}
              >
                <Store className="size-5 shrink-0" />
                <span className={isSidebarCollapsed ? "md:sr-only" : ""}>
                  فروشگاه
                </span>
              </Link>
              <Link
                href="/dashboard"
                onClick={closeMenu}
                title="پنل کاربری"
                aria-label="پنل کاربری"
                className={`flex min-h-11 items-center gap-3 rounded-lg px-3 py-2.5 text-muted-foreground transition-colors hover:bg-muted hover:text-foreground ${isSidebarCollapsed ? "md:justify-center md:gap-0 md:px-0" : ""}`}
              >
                <UserIcon className="size-5 shrink-0" />
                <span className={isSidebarCollapsed ? "md:sr-only" : ""}>
                  پنل کاربری
                </span>
              </Link>
            </nav>
          </div>

          {/* Footer Section */}
          <div className="mt-auto">
            <div className="mb-4 flex justify-between gap-2 md:hidden">
              <SignOutButton />
              <ThemeHandler />
            </div>
            <Card
              className={`hidden gap-0 border-dashed border-border bg-muted/40 shadow-none md:block ${isSidebarCollapsed ? "md:p-2" : "md:p-4"}`}
              title={isSidebarCollapsed ? "خوش آمدید! مدیر کل" : undefined}
            >
              {isSidebarCollapsed && (
                <UserStar
                  className="mx-auto hidden size-5 text-primary md:block"
                  aria-hidden="true"
                />
              )}
              <p
                className={`text-center text-sm leading-relaxed text-muted-foreground ${isSidebarCollapsed ? "md:sr-only" : ""}`}
              >
                خوش آمدید! شما با سطح دسترسی{" "}
                <b className="text-primary">مدیر کل</b> وارد شده‌اید.
              </p>
            </Card>
          </div>
        </aside>

        {/* Main Content */}
        <main className="min-w-0 p-4 md:flex-1 md:overflow-y-auto md:p-6">
          <div className="mx-auto max-w-full">{children}</div>
        </main>
      </div>
    </div>
  );
}

export default PanelAdminLayout;
