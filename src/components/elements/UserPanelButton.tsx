"use client";

import Link from "next/link";
import { ChevronDown, LogOut, User, UserStar } from "lucide-react";
import { useState, useRef, useEffect } from "react";
import { signOut } from "next-auth/react";
import type { Session } from "next-auth";
import { Button } from "@/components/ui/button";

interface UserPanelButtonProps {
  session: Session | null;
}

export default function UserPanelButton({ session }: UserPanelButtonProps) {
  const [isOpen, setIsOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        dropdownRef.current &&
        event.target instanceof Node &&
        !dropdownRef.current.contains(event.target)
      ) {
        setIsOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  if (!session) {
    return (
      <Button asChild variant="outline" className="h-11 gap-2 rounded-lg border-border px-3 text-foreground shadow-sm hover:bg-muted hover:text-foreground">
        <Link href="/signin">
          <User aria-hidden="true" className="size-5" strokeWidth={1.5} />
          <span className="text-sm font-medium">ورود</span>
        </Link>
      </Button>
    );
  }

  return (
    <div className="relative z-60 flex justify-center" ref={dropdownRef}>
      <Button
        type="button"
        variant="outline"
        onClick={() => setIsOpen(!isOpen)}
        aria-label="حساب کاربری"
        aria-expanded={isOpen}
        aria-haspopup="true"
        className="h-11 gap-1.5 rounded-lg border-border px-3 text-foreground shadow-sm hover:bg-muted hover:text-foreground"
      >
        <User aria-hidden="true" className="size-5" strokeWidth={1.5} />

        <ChevronDown
          aria-hidden="true"
          className={`size-5 transition-transform duration-300 ${isOpen ? "rotate-180" : ""}`}
          strokeWidth={1.5}
        />
      </Button>

      {/* منوی دراپ‌داون */}
      {isOpen && (
        <div
          className="absolute left-1/2 top-full mt-2 flex w-36 -translate-x-1/2 flex-col gap-3 rounded-lg border border-border bg-popover p-4 text-center text-popover-foreground shadow-lg divide-y divide-border animate-in fade-in zoom-in-95 duration-200"
          dir="rtl"
        >
          {session?.user?.role === "ADMIN" && (
            <Link
              href="/panel"
              className="flex items-center justify-center gap-1 rounded-sm pb-3 text-sm text-foreground transition-colors hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring motion-reduce:transition-none"
              onClick={() => setIsOpen(false)}
            >
              <UserStar aria-hidden="true" size={16} />
              پنل ادمین
            </Link>
          )}
          <Link
            href="/dashboard"
            className="flex items-center justify-center gap-1 rounded-sm pb-3 text-sm text-foreground transition-colors hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring motion-reduce:transition-none"
            onClick={() => setIsOpen(false)}
          >
            <User aria-hidden="true" size={16} />
            پنل کاربری
          </Link>
          <Button
            type="button"
            variant="ghost"
            className="h-auto w-full justify-center gap-1.5 rounded-sm px-0 py-1 text-sm text-destructive hover:bg-destructive/10 hover:text-destructive"
            onClick={() => signOut()}
          >
            خروج
            <LogOut aria-hidden="true" size={16} className="scale-x-[-1]" />
          </Button>
        </div>
      )}
    </div>
  );
}
