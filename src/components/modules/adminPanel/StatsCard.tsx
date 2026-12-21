import { Boxes, DollarSign, Package, PackageX } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { cn } from "@/lib/utils";

interface StatsCardProps {
  title: string;
  value?: string | number;
  name: string;
}

const statConfig = {
  totalCount: { Icon: Boxes, color: "text-primary", surface: "bg-primary/10" },
  totalStock: { Icon: Package, color: "text-success", surface: "bg-success/10" },
  totalValue: { Icon: DollarSign, color: "text-warning", surface: "bg-warning/10" },
  outOfStock: { Icon: PackageX, color: "text-destructive", surface: "bg-destructive/10" },
} as const;

function StatsCard({ title, value, name }: StatsCardProps) {
  const config = statConfig[name as keyof typeof statConfig];
  const Icon = config?.Icon ?? Boxes;

  return (
    <Card className="gap-0 border-border py-0 shadow-sm">
      <CardContent className="flex min-h-[4.25rem] flex-row items-center gap-2 p-2.5 sm:gap-2.5 sm:p-3">
        <span
          className={cn(
            "flex size-8 shrink-0 items-center justify-center rounded-lg",
            config?.surface ?? "bg-muted",
          )}
        >
          <Icon className={cn("size-4", config?.color ?? "text-muted-foreground")} />
        </span>
        <div className="min-w-0">
          <p className="line-clamp-1 text-[11px] leading-4 text-muted-foreground sm:text-xs">
            {title}
          </p>
          <p className="truncate text-base font-bold leading-5 text-foreground sm:text-lg">
            {value}
          </p>
        </div>
      </CardContent>
    </Card>
  );
}

export default StatsCard;
