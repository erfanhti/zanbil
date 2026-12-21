"use client";

import { ReactNode } from "react";
import { ChevronUp, ChevronDown } from "lucide-react";
import { e2p } from "@/utils/replaceNumbers";

interface StatCardProps {
  title: string;
  value: string;
  icon: ReactNode;
  iconBg: string;
  growth?: number;
  subtitle?: string;
}

export default function StatCard({
  title,
  value,
  icon,
  iconBg,
  growth,
  subtitle,
}: StatCardProps) {
  const isPositive = growth !== undefined && growth >= 0;

  return (
    <div className="flex min-w-0 flex-col gap-4 rounded-lg border border-border bg-card p-4 text-card-foreground shadow-[0_4px_12px_rgb(15_23_42_/_0.12)] dark:shadow-none sm:p-6">
      <div className="flex min-w-0 items-start justify-between gap-2">
        <div className={`shrink-0 rounded-lg p-2 sm:p-3 ${iconBg} dark:bg-muted`}>
          {icon}
        </div>
        <div className="flex min-w-0 flex-wrap items-start justify-end gap-1">
          {growth !== undefined && (
            <span
              className={`flex shrink-0 items-center gap-1 text-xs font-bold px-2 py-1 rounded-full ${
                isPositive
                  ? "bg-green-50 dark:bg-green-900/30 text-green-600 dark:text-green-400"
                  : "bg-red-50 dark:bg-red-900/30 text-red-600 dark:text-red-400"
              }`}
            >
              {isPositive ? <ChevronUp size={12} /> : <ChevronDown size={12} />}
              {e2p(Math.abs(growth))}٪
            </span>
          )}
          {subtitle && (
            <p className="mt-1 min-w-0 wrap-break-word text-left text-xs text-muted-foreground sm:text-right">
              {subtitle}
            </p>
          )}
        </div>
      </div>
      <div className="flex min-w-0 flex-col items-start gap-1">
        <p className="min-w-0 wrap-break-word text-sm text-muted-foreground">{title}:</p>
        <h3 className="min-w-0 whitespace-nowrap text-lg font-bold text-foreground sm:text-2xl">
          {value}
        </h3>
      </div>
    </div>
  );
}
