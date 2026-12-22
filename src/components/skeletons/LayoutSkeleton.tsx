import type { ReactNode } from "react";

type LayoutSkeletonVariant = "store" | "dashboard" | "panel";

interface LayoutSkeletonProps {
  variant: LayoutSkeletonVariant;
}

function SkeletonBlock({ className }: { className: string }) {
  return (
    <div
      className={`animate-pulse rounded-md bg-foreground/10 motion-reduce:animate-none ${className}`}
    />
  );
}

function StoreSkeleton() {
  return (
    <header
      aria-hidden="true"
      className="w-full border-b border-border bg-card shadow-sm"
    >
      <div className="container mx-auto space-y-4 px-4 pb-3 pt-4">
        <div className="flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <SkeletonBlock className="h-11 w-11" />
            <div className="hidden space-y-2 sm:block">
              <SkeletonBlock className="h-5 w-28" />
              <SkeletonBlock className="h-2.5 w-20" />
            </div>
          </div>
          <SkeletonBlock className="hidden h-11 w-full max-w-xl md:block" />
          <div className="flex gap-2">
            <SkeletonBlock className="h-10 w-10" />
            <SkeletonBlock className="h-10 w-10" />
            <SkeletonBlock className="h-10 w-10" />
          </div>
        </div>
        <SkeletonBlock className="h-11 w-full md:hidden" />
      </div>
      <div className="hidden h-12 border-t border-border lg:block" />
    </header>
  );
}

function WorkspaceSkeleton({ variant }: { variant: "dashboard" | "panel" }) {
  const itemCount = variant === "dashboard" ? 6 : 8;
  return (
    <div
      aria-hidden="true"
      dir="rtl"
      className="flex min-h-dvh flex-col bg-background"
    >
      <header className="sticky top-0 z-10 flex h-20 w-full items-center justify-between border-b border-border bg-card/80 px-6 backdrop-blur-sm md:fixed">
        <SkeletonBlock className="h-9 w-40" />
        <div className="flex gap-3">
          <SkeletonBlock className="h-10 w-10" />
          <SkeletonBlock className="h-10 w-24" />
        </div>
      </header>
      <div className="md:flex md:h-screen md:overflow-hidden md:pt-20">
        <aside className="hidden w-72 shrink-0 space-y-2 border-l border-border bg-card p-4 md:block">
          <SkeletonBlock className="mb-5 h-5 w-32" />
          {Array.from({ length: itemCount }, (_, index) => (
            <SkeletonBlock key={index} className="h-11 w-full" />
          ))}
        </aside>
        <main className="space-y-5 p-4 md:flex-1 md:overflow-y-auto md:p-6">
          <SkeletonBlock className="h-9 w-48" />
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {Array.from({ length: 4 }, (_, index) => (
              <SkeletonBlock key={index} className="h-32 w-full" />
            ))}
          </div>
          <SkeletonBlock className="h-72 w-full" />
        </main>
      </div>
    </div>
  );
}

export default function LayoutSkeleton({
  variant,
}: LayoutSkeletonProps): ReactNode {
  return variant === "store" ? (
    <StoreSkeleton />
  ) : (
    <WorkspaceSkeleton variant={variant} />
  );
}
