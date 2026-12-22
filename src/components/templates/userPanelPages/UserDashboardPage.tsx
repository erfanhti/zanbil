import { sp, e2p } from "@/utils/replaceNumbers";
import Link from "next/link";
import {
  ShoppingBag,
  Heart,
  User,
  Clock,
  CheckCircle,
  Package,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";

interface DashboardUser {
  _id: string;
  name: string;
  email: string;
  createdAt: string;
}

type OrderStatus =
  | "pending"
  | "confirmed"
  | "processing"
  | "shipped"
  | "delivered"
  | "cancelled";

interface DashboardOrder {
  _id: string;
  orderNumber: string;
  status: OrderStatus;
  totalPrice: number;
  createdAt: string;
}

interface UserDashboardPageProps {
  user: DashboardUser;
  orders: DashboardOrder[];
  favoritesCount: number;
}

const STATUS_MAP: Record<
  OrderStatus,
  {
    label: string;
    variant: "warning" | "info" | "secondary" | "success" | "destructive";
  }
> = {
  pending: {
    label: "در انتظار",
    variant: "warning",
  },
  confirmed: {
    label: "تایید شده",
    variant: "info",
  },
  processing: {
    label: "در حال پردازش",
    variant: "secondary",
  },
  shipped: {
    label: "ارسال شده",
    variant: "info",
  },
  delivered: {
    label: "تحویل داده شده",
    variant: "success",
  },
  cancelled: {
    label: "لغو شده",
    variant: "destructive",
  },
};

export default function UserDashboardPage({
  user,
  orders,
  favoritesCount,
}: UserDashboardPageProps) {
  const totalOrders = orders.length;
  const deliveredOrders = orders.filter((o) => o.status === "delivered").length;
  const pendingOrders = orders.filter(
    (o) =>
      o.status === "pending" ||
      o.status === "processing" ||
      o.status === "confirmed" ||
      o.status === "shipped",
  ).length;
  // const cancelledOrders = orders.filter((o) => o.status === "cancelled").length;
  const totalSpent = orders
    .filter((o) => o.status !== "cancelled")
    .reduce((sum, o) => sum + o.totalPrice, 0);

  const recentOrders = orders.slice(0, 5);

  return (
    <div className="space-y-6">
      {/* خوش‌آمدگویی */}
      <section className="rounded-lg border border-brand-secondary bg-linear-to-l from-brand-secondary via-brand to-brand-secondary p-4 text-white shadow-[0_4px_12px_rgb(15_23_42/0.12)] sm:p-6 [&_p]:text-white/85 dark:border-border dark:bg-card dark:bg-linear-to-l dark:from-[color-mix(in_oklab,var(--ds-brand)_35%,var(--ds-card))] dark:via-[color-mix(in_oklab,var(--ds-brand)_15%,var(--ds-card))] dark:to-card dark:shadow-none">
        <div className="min-w-0">
          <p className="mb-1 text-sm font-medium dark:text-brand!">خوش آمدید</p>
          <h1 className="text-[28px] leading-tight font-bold tracking-tight">
            پنل کاربری
          </h1>
          <p className="mt-1 text-sm">خلاصه‌ای از فعالیت‌های شما در فروشگاه</p>
        </div>
      </section>

      {/* کارت‌های آمار */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          title="کل سفارشات"
          value={e2p(totalOrders)}
          icon={<ShoppingBag className="size-6 text-primary" />}
          bg="bg-primary/10"
          href="/dashboard/orders"
        />
        <StatCard
          title="تحویل‌شده"
          value={e2p(deliveredOrders)}
          icon={<CheckCircle className="size-6 text-success" />}
          bg="bg-success/10"
        />
        <StatCard
          title="در جریان"
          value={e2p(pendingOrders)}
          icon={<Clock className="size-6 text-warning" />}
          bg="bg-warning/10"
        />
        <StatCard
          title="علاقه‌مندی‌ها"
          value={e2p(favoritesCount)}
          icon={<Heart className="size-6 text-destructive" />}
          bg="bg-destructive/10"
          href="/dashboard/favorites"
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* آخرین سفارشات */}
        <Card className="gap-0 border-border p-6 shadow-sm lg:col-span-2">
          <div className="flex items-center justify-between mb-5">
            <h2 className="flex items-center gap-2 font-bold text-foreground">
              <span className="h-6 w-1.5 rounded-full bg-brand-accent"></span>
              آخرین سفارشات
            </h2>
            <Link
              href="/dashboard/orders"
              className="min-h-11 rounded-lg px-3 text-sm text-primary transition-colors hover:bg-muted hover:text-foreground"
            >
              مشاهده همه ←
            </Link>
          </div>

          {recentOrders.length === 0 ? (
            <div className="py-10 text-center text-muted-foreground">
              <Package className="w-10 h-10 mx-auto mb-3 opacity-50" />
              <p>هنوز سفارشی ثبت نکرده‌اید</p>
              <Link
                href="/"
                className="mt-2 inline-flex min-h-11 items-center rounded-lg px-3 text-sm text-primary hover:bg-muted hover:text-foreground"
              >
                رفتن به فروشگاه
              </Link>
            </div>
          ) : (
            <div className="space-y-3">
              {recentOrders.map((order) => (
                <div
                  key={order._id}
                  className="flex items-center justify-between gap-3 rounded-lg border border-border bg-muted/40 p-3 transition-colors hover:bg-muted motion-reduce:transition-none"
                >
                  <div>
                    <p className="mb-1 font-mono text-xs text-muted-foreground">
                      {order.orderNumber}
                    </p>
                    <p className="text-sm font-bold text-foreground">
                      {sp(order.totalPrice)} تومان
                    </p>
                  </div>
                  <div className="flex items-center gap-3">
                    <Badge variant={STATUS_MAP[order.status].variant}>
                      {STATUS_MAP[order.status]?.label}
                    </Badge>
                    <p className="hidden text-xs text-muted-foreground sm:block">
                      {e2p(
                        new Date(order.createdAt).toLocaleDateString("fa-IR"),
                      )}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </Card>

        {/* اطلاعات کاربر + میانبرها */}
        <div className="flex flex-col gap-4">
          {/* پروفایل */}
          <Card className="gap-0 border-border p-6 shadow-sm">
            <div className="mb-4 flex items-center gap-3">
              <div className="flex size-12 items-center justify-center rounded-full bg-primary/10">
                <User className="size-6 text-primary" />
              </div>
              <div>
                <p className="font-bold text-foreground">{user.name}</p>
                <p className="truncate text-xs text-muted-foreground">
                  {user.email}
                </p>
              </div>
            </div>
            <div className="mb-4 text-xs text-muted-foreground">
              عضو از {e2p(new Date(user.createdAt).toLocaleDateString("fa-IR"))}
            </div>
            <Button
              asChild
              variant="outline"
              className="h-11 w-full border-border"
            >
              <Link href="/dashboard/profile">ویرایش پروفایل</Link>
            </Button>
          </Card>

          {/* مجموع خرید */}
          <Card className="gap-0 border-success/30 bg-success/5 p-5 shadow-none">
            <p className="mb-1 text-sm text-muted-foreground">مجموع خرید شما</p>
            <p className="text-2xl font-bold text-success">
              {sp(totalSpent)} تومان
            </p>
            <p className="mt-1 text-xs text-muted-foreground">
              از {e2p(deliveredOrders)} سفارش تحویل‌شده
            </p>
          </Card>
        </div>
      </div>
    </div>
  );
}

interface StatCardProps {
  title: string;
  value?: string;
  icon: React.ReactNode;
  bg: string;
  href?: string;
}

function StatCard({ title, value, icon, bg, href }: StatCardProps) {
  const content = (
    <div
      className={`${bg} flex items-center gap-4 rounded-xl border border-border p-5 text-card-foreground transition-colors hover:border-primary/40 motion-reduce:transition-none`}
    >
      <div className="rounded-lg bg-card p-2 shadow-sm">{icon}</div>
      <div>
        <p className="text-2xl font-bold text-foreground">{value}</p>
        <p className="text-xs text-muted-foreground">{title}</p>
      </div>
    </div>
  );

  if (href)
    return (
      <Link
        href={href}
        className="block rounded-xl outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
      >
        {content}
      </Link>
    );
  return content;
}
