"use client";

import Link from "next/link";
import { useState } from "react";
import {
  Store,
  Menu,
  Heart,
  X,
  Info,
  Phone,
  HelpCircle,
  BriefcaseBusiness,
  PackageSearch,
  Search,
} from "lucide-react";
import HeaderSearch from "../modules/mainPage/HeaderSearch";
import UserPanelButton from "../elements/UserPanelButton";
import CartIcon from "../elements/CartIcon";
import ThemeHandler from "../elements/ThemeHandler";
import CategoryDropDownMenu from "../modules/mainPage/CategoryDropDownMenu";
import {
  Sheet,
  SheetClose,
  SheetContent,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import { Button } from "@/components/ui/button";
import type { Session } from "next-auth";

interface HeaderClientProps {
  session: Session | null;
}

export default function HeaderClient({ session }: HeaderClientProps) {
  const [isOpenMenu, setIsOpenMenu] = useState(false);
  const [isMobileSearchOpen, setIsMobileSearchOpen] = useState(false);

  const closeMenu = () => setIsOpenMenu(false);

  return (
    <>
      <header className="sticky top-0 z-50 w-full border-b border-border bg-background/95 shadow-sm backdrop-blur supports-backdrop-filter:bg-background/90">
        <div className="container mx-auto px-2 pb-2 pt-3 sm:px-4">
          <div className="flex items-center justify-between gap-3 md:gap-8">
            <div className="flex items-center gap-2 sm:gap-4">
              <Button
                type="button"
                variant="ghost"
                size="icon-sm"
                className="size-11 lg:hidden text-foreground"
                onClick={() => setIsOpenMenu(true)}
                aria-label="بازکردن منو"
                aria-expanded={isOpenMenu}
              >
                <Menu className="size-5" />
              </Button>

              <Link href="/" className="group flex items-center gap-2.5">
                <span className="flex size-11 items-center justify-center rounded-lg bg-primary">
                  <Store
                    aria-hidden="true"
                    className="size-6 text-primary-foreground"
                    strokeWidth={2}
                  />
                </span>
                <span className="hidden flex-col sm:flex">
                  <span className="text-xl font-bold leading-none tracking-tight text-foreground">
                    نکست شاپ
                  </span>
                  <span className="mt-1 text-[10px] font-semibold tracking-widest text-primary">
                    Next.js Shop
                  </span>
                </span>
              </Link>
            </div>

            <div className="hidden w-full max-w-xl md:block">
              <HeaderSearch />
            </div>

            <div className="flex items-center gap-2 sm:gap-2 md:gap-4">
              <Button
                type="button"
                variant="outline"
                size="icon-sm"
                className="size-11 rounded-lg border-border text-foreground shadow-sm md:hidden"
                onClick={() => setIsMobileSearchOpen((isOpen) => !isOpen)}
                aria-label={
                  isMobileSearchOpen ? "بستن جستجو" : "جستجوی محصولات"
                }
                aria-expanded={isMobileSearchOpen}
                aria-controls="mobile-product-search"
              >
                <Search aria-hidden="true" className="size-5" />
              </Button>
              <ThemeHandler />
              <UserPanelButton session={session} />
              <CartIcon />
            </div>
          </div>

          <div
            id="mobile-product-search"
            aria-hidden={!isMobileSearchOpen}
            className={`grid overflow-visible transition-[grid-template-rows,opacity,margin] duration-300 ease-in-out motion-reduce:transition-none md:hidden ${isMobileSearchOpen ? "mt-3 grid-rows-[1fr] opacity-100" : "mt-0 grid-rows-[0fr] opacity-0"}`}
          >
            <div className="min-h-0 overflow-visible">
              <HeaderSearch />
            </div>
          </div>
        </div>

        <nav
          className="hidden bg-transparent lg:block"
          aria-label="ناوبری فروشگاه"
        >
          <div className="container mx-auto px-4">
            <div className="flex h-12 items-center gap-6">
              <CategoryDropDownMenu />
              <div className="flex items-center gap-5 text-sm font-medium text-muted-foreground">
                <Link
                  href="/dashboard/favorites"
                  className="group flex items-center gap-1.5 transition-colors duration-300 hover:text-primary"
                >
                  لیست علاقه‌مندی‌ها
                  <Heart
                    aria-hidden="true"
                    size={14}
                    strokeWidth={3}
                    className="transition-colors group-hover:fill-destructive group-hover:text-destructive"
                  />
                </Link>
                <Link
                  href="/tracking"
                  className="transition-colors duration-300 hover:text-primary"
                >
                  پیگیری سفارش
                </Link>
                <Link
                  href="/about"
                  className="transition-colors duration-300 hover:text-primary"
                >
                  درباره ما
                </Link>
                <Link
                  href="/faq"
                  className="transition-colors duration-300 hover:text-primary"
                >
                  سوالات متداول
                </Link>
                <Link
                  href="/contact"
                  className="transition-colors duration-300 hover:text-primary"
                >
                  تماس با ما
                </Link>
              </div>
            </div>
          </div>
        </nav>
      </header>

      <Sheet open={isOpenMenu} onOpenChange={setIsOpenMenu}>
        <SheetContent
          side="right"
          showCloseButton={false}
          className="w-[min(18rem,85vw)] max-w-sm gap-0 overflow-hidden border-s-0 border-e p-0"
        >
          <SheetHeader className="flex-row items-center justify-between border-b border-border bg-muted/30 p-4">
            <div className="flex items-center gap-2">
              <span className="flex size-10 items-center justify-center rounded-lg bg-primary">
                <Store
                  aria-hidden="true"
                  className="size-5 text-primary-foreground"
                  strokeWidth={2}
                />
              </span>
              <SheetTitle className="text-lg">نکست شاپ</SheetTitle>
            </div>
            <SheetClose asChild>
              <Button
                type="button"
                variant="ghost"
                size="icon-sm"
                className="size-11 rounded-lg"
                aria-label="بستن منو"
              >
                <X aria-hidden="true" />
              </Button>
            </SheetClose>
          </SheetHeader>

          <div className="flex flex-1 flex-col gap-2 overflow-y-auto p-4">
            <div className="mb-2">
              <CategoryDropDownMenu closeMenu={closeMenu} />
            </div>

            <nav
              className="mt-2 flex flex-col gap-1 border-t border-border pt-4"
              aria-label="ناوبری موبایل فروشگاه"
            >
              <Link
                href="/dashboard/favorites"
                onClick={closeMenu}
                className="flex min-h-11 items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium text-foreground transition-colors duration-300 hover:bg-muted hover:text-primary"
              >
                <Heart aria-hidden="true" className="size-5" />
                لیست علاقه‌مندی‌ها
              </Link>
              <Link
                href="/tracking"
                onClick={closeMenu}
                className="flex min-h-11 items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium text-foreground transition-colors duration-300 hover:bg-muted hover:text-primary"
              >
                <PackageSearch aria-hidden="true" className="size-5" />
                پیگیری سفارش
              </Link>
              <Link
                href="/about"
                onClick={closeMenu}
                className="flex min-h-11 items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium text-foreground transition-colors duration-300 hover:bg-muted hover:text-primary"
              >
                <Info aria-hidden="true" className="size-5" />
                درباره ما
              </Link>
              <Link
                href="/contact"
                onClick={closeMenu}
                className="flex min-h-11 items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium text-foreground transition-colors duration-300 hover:bg-muted hover:text-primary"
              >
                <Phone aria-hidden="true" className="size-5" />
                تماس با ما
              </Link>
              <Link
                href="/faq"
                onClick={closeMenu}
                className="flex min-h-11 items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium text-foreground transition-colors duration-300 hover:bg-muted hover:text-primary"
              >
                <HelpCircle aria-hidden="true" className="size-5" />
                سوالات متداول
              </Link>
              <Link
                href="/services"
                onClick={closeMenu}
                className="flex min-h-11 items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium text-foreground transition-colors duration-300 hover:bg-muted hover:text-primary"
              >
                <BriefcaseBusiness aria-hidden="true" className="size-5" />
                خدمات ما
              </Link>
            </nav>
          </div>
        </SheetContent>
      </Sheet>
    </>
  );
}
