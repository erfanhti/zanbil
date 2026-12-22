import Link from "next/link";
import { ChevronLeft } from "lucide-react";
import type { LucideIcon } from "lucide-react";

interface SectionHeaderProps {
  icon: LucideIcon;
  title: string;
  subtitle?: string;
  href?: string;
  iconColor: string;
}

function SectionHeader({
  icon: Icon,
  title,
  subtitle,
  href,
  iconColor="bg-brand-accent",
}: SectionHeaderProps) {
  return (
    <div className="mb-6 flex items-center justify-between gap-3">
      <div className="flex items-center gap-3">
        <div className={`shrink-0 rounded-xl p-2.5 ${iconColor}`}>
          <Icon className="size-5 text-card" strokeWidth={2} aria-hidden="true" />
        </div>
        <div className="min-w-0">
          <h2 className="text-lg font-black leading-tight text-foreground md:text-xl">
            {title}
          </h2>
          {subtitle && (
            <p className="mt-0.5 text-xs text-muted-foreground">
              {subtitle}
            </p>
          )}
        </div>
      </div>

      {href && (
        <Link
          href={href}
          className="flex shrink-0 items-center gap-1 whitespace-nowrap rounded-md text-sm font-medium text-primary transition-colors hover:text-brand-secondary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background motion-reduce:transition-none"
        >
          مشاهده همه
          <ChevronLeft className="w-4 h-4" />
        </Link>
      )}
    </div>
  );
}

export default SectionHeader;
