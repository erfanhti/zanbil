"use client";

import { useEffect, useRef, useState, type ReactNode, type TouchEvent } from "react";
import { Filter, X } from "lucide-react";

import { Button } from "@/components/ui/button";
import {
  Sheet,
  SheetClose,
  SheetContent,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";

interface MobileFilterSheetProps {
  isOpen: boolean;
  onClose: () => void;
  onApply: () => void;
  children: ReactNode;
}

const CLOSE_THRESHOLD = 120;
const CLOSE_DURATION_MS = 300;

export default function MobileFilterSheet({
  isOpen,
  onClose,
  onApply,
  children,
}: MobileFilterSheetProps) {
  const startYRef = useRef<number | null>(null);
  const closeTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const [dragY, setDragY] = useState(0);
  const [isDragging, setIsDragging] = useState(false);
  const [isClosing, setIsClosing] = useState(false);

  useEffect(() => {
    if (isOpen) {
      if (closeTimerRef.current) clearTimeout(closeTimerRef.current);
      closeTimerRef.current = null;
      setDragY(0);
      setIsDragging(false);
      setIsClosing(false);
    }

    return () => {
      if (closeTimerRef.current) clearTimeout(closeTimerRef.current);
    };
  }, [isOpen]);

  const handleClose = () => {
    if (isClosing) return;
    setIsDragging(false);
    setIsClosing(true);
    closeTimerRef.current = setTimeout(onClose, CLOSE_DURATION_MS);
  };

  const handleTouchStart = (event: TouchEvent<HTMLDivElement>) => {
    if (isClosing) return;
    startYRef.current = event.touches[0]?.clientY ?? null;
    setIsDragging(true);
  };

  const handleTouchMove = (event: TouchEvent<HTMLDivElement>) => {
    if (!isDragging || startYRef.current === null) return;
    const currentY = event.touches[0]?.clientY;
    if (currentY === undefined) return;
    setDragY(Math.max(0, currentY - startYRef.current));
  };

  const handleTouchEnd = () => {
    startYRef.current = null;
    setIsDragging(false);
    if (dragY > CLOSE_THRESHOLD) {
      handleClose();
    } else {
      setDragY(0);
    }
  };

  return (
    <Sheet
      open={isOpen}
      onOpenChange={(open) => {
        if (!open) handleClose();
      }}
    >
      <SheetContent
        side="bottom"
        showCloseButton={false}
        className="max-h-[85dvh] gap-0 overflow-hidden rounded-t-3xl border-x-0 border-b-0 p-0 pb-[env(safe-area-inset-bottom)]"
        style={{
          translate: isClosing ? "0 100%" : `0 ${dragY}px`,
          transition: isDragging ? "none" : `translate ${CLOSE_DURATION_MS}ms ease-out`,
        }}
        onTouchStart={handleTouchStart}
        onTouchMove={handleTouchMove}
        onTouchEnd={handleTouchEnd}
      >
        <div
          aria-hidden="true"
          className="flex shrink-0 justify-center py-3"
        >
          <div className="h-1.5 w-12 rounded-full bg-muted-foreground/30" />
        </div>

        <SheetHeader className="flex-row items-center justify-between border-b border-border px-5 pb-3 pt-0">
          <SheetTitle className="flex items-center gap-2 text-base">
            <Filter aria-hidden="true" className="size-4.5" />
            فیلترها
          </SheetTitle>
          <SheetClose asChild>
            <Button
              type="button"
              variant="ghost"
              size="icon-sm"
              className="size-11 rounded-lg"
              aria-label="بستن فیلترها"
            >
              <X aria-hidden="true" />
            </Button>
          </SheetClose>
        </SheetHeader>

        <div className="min-h-0 flex-1 overflow-y-auto p-5">{children}</div>

        <div className="shrink-0 border-t border-border bg-popover p-4">
          <Button type="button" className="min-h-11 w-full" onClick={onApply}>
            اعمال فیلترها
          </Button>
        </div>
      </SheetContent>
    </Sheet>
  );
}
