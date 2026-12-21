import type { LucideIcon } from "lucide-react";
import {
  RotateCcw,
  Truck,
  HeadphonesIcon,
  BadgeCheck,
  ShieldCheck,
} from "lucide-react";


interface TrustBadge {
  icon: LucideIcon;
  title: string;
  desc: string;
  color: string;
  bg: string;
}

const badges: TrustBadge[] = [
  {
    icon: ShieldCheck,
    title: "پرداخت امن",
    desc: "درگاه معتبر و مطمئن",
    color: "text-success",
    bg: "bg-success/10",
  },
  {
    icon: RotateCcw,
    title: "۷ روز بازگشت",
    desc: "ضمانت بازگشت کالا",
    color: "text-info",
    bg: "bg-info/10",
  },
  {
    icon: Truck,
    title: "ارسال سریع",
    desc: "۱ تا ۳ روز کاری",
    color: "text-primary",
    bg: "bg-primary/10",
  },
  {
    icon: HeadphonesIcon,
    title: "پشتیبانی ۲۴/۷",
    desc: "همیشه در کنار شما",
    color: "text-warning",
    bg: "bg-warning/10",
  },
  {
    icon: BadgeCheck,
    title: "کالای اصل",
    desc: "تضمین سلامت فیزیکی",
    color: "text-brand-accent",
    bg: "bg-brand-accent/10",
  },
];

export default function TrustBadges() {
  return (
    <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
      {badges.map((b) => (
        <div
          key={b.title}
          className={`flex flex-col items-center gap-2 rounded-lg border border-border/70 p-3 ${b.bg} text-center`}
        >
          <b.icon aria-hidden="true" size={22} className={b.color} />
          <div>
            <p className="text-xs font-bold text-foreground">
              {b.title}
            </p>
            <p className="mt-0.5 text-xs text-muted-foreground">
              {b.desc}
            </p>
          </div>
        </div>
      ))}
    </div>
  );
}
