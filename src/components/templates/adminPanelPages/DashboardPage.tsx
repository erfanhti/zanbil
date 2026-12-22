"use client";

import { useRef, useState, useTransition } from "react";
import { e2p, sp } from "@/utils/replaceNumbers";
import {
  ShoppingBag,
  Users,
  Package,
  DollarSign,
  Clock,
  XCircle,
} from "lucide-react";
import {
  getOrdersAnalytics,
  getUsersAnalytics,
  getProductsAnalytics,
  getPaymentMethodsAnalytics,
} from "@/actions/dashboardActions";
import type { PaymentMethodsAnalyticsData } from "@/actions/dashboardActions";

// chart primitives
import ChartSection from "@/components/charts/ChartSection";
import PeriodSelector from "@/components/charts/PeriodSelector";

// chart sections
import OrdersChart from "@/components/charts/OrdersChart";
import type { OrdersChartProps } from "@/components/charts/OrdersChart";
import UsersChart from "@/components/charts/UsersChart";
import type { UsersChartProps } from "@/components/charts/UsersChart";
import ProductsChart from "@/components/charts/ProductsChart";
import type { ProductsChartProps } from "@/components/charts/ProductsChart";
import PaymentMethodsChart from "@/components/charts/PaymentMethodsChart";

// standalone UI blocks
import StatCard from "@/components/modules/adminPanel/DashboardStatCard";
import CouponsTable from "@/components/templates/adminPanelPages/CouponsTable";
import type { SerializedCoupon } from "@/components/templates/adminPanelPages/CouponsTable";

interface OverviewStats {
  totalRevenue: number;
  totalOrders: number;
  totalUsers: number;
  totalProducts: number;
  totalCategories: number;
  pendingOrders: number;
  cancelledOrders: number;
  growth: { revenue: number; orders: number; users: number };
}

type OrdersAnalyticsData = OrdersChartProps["data"];
type UsersAnalyticsData = UsersChartProps["data"];
type ProductsAnalyticsData = ProductsChartProps["data"];

interface CouponsData {
  coupons: SerializedCoupon[];
  total: number;
  totalPages: number;
}

interface DashboardPageProps {
  adminName: string;
  adminEmail: string;
  overviewStats: OverviewStats;
  initialOrdersData: OrdersAnalyticsData;
  initialUsersData: UsersAnalyticsData;
  initialProductsData: ProductsAnalyticsData;
  initialPaymentMethodsData: PaymentMethodsAnalyticsData;
  initialCoupons: CouponsData;
}

// ─── hook: encapsulates period state + data fetch for one analytics section ──
function useAnalyticsSection<T>(
  initialData: T,
  fetchFn: (
    period?: string,
    customStart?: string,
    customEnd?: string,
  ) => Promise<T>,
) {
  const [period, setPeriod] = useState("monthly");
  const [customStart, setCustomStart] = useState("");
  const [customEnd, setCustomEnd] = useState("");
  const [data, setData] = useState(initialData);
  const [error, setError] = useState<string | null>(null);
  const [isLoading, startTransition] = useTransition();
  const requestIdRef = useRef(0);

  const loadData = (request: () => Promise<T>) => {
    const requestId = ++requestIdRef.current;
    setError(null);
    startTransition(async () => {
      try {
        const result = await request();
        if (requestId === requestIdRef.current) {
          setData(result);
        }
      } catch (error) {
        console.error("Dashboard analytics error:", error);
        if (requestId === requestIdRef.current) {
          setError("دریافت اطلاعات این نمودار با خطا مواجه شد.");
        }
      }
    });
  };

  const handlePeriodChange = (p: string) => {
    setPeriod(p);
    if (p === "custom") return;
    loadData(() => fetchFn(p));
  };

  const handleCustomChange = (type: "start" | "end", val: string) => {
    const newStart = type === "start" ? val : customStart;
    const newEnd = type === "end" ? val : customEnd;
    if (type === "start") setCustomStart(val);
    if (type === "end") setCustomEnd(val);
    if (newStart && newEnd) {
      loadData(() => fetchFn("custom", newStart, newEnd));
    }
  };

  return {
    period,
    customStart,
    customEnd,
    data,
    isLoading,
    error,
    handlePeriodChange,
    handleCustomChange,
  };
}

// ─── Main ─────────────────────────────────────────────────────────────────────
export default function DashboardPage({
  adminName,
  adminEmail,
  overviewStats,
  initialOrdersData,
  initialUsersData,
  initialProductsData,
  initialPaymentMethodsData,
  initialCoupons,
}: DashboardPageProps) {
  const orders = useAnalyticsSection<OrdersAnalyticsData>(
    initialOrdersData,
    getOrdersAnalytics,
  );
  const users = useAnalyticsSection<UsersAnalyticsData>(
    initialUsersData,
    getUsersAnalytics,
  );
  const products = useAnalyticsSection<ProductsAnalyticsData>(
    initialProductsData,
    getProductsAnalytics,
  );
  const paymentMethods = useAnalyticsSection<PaymentMethodsAnalyticsData>(
    initialPaymentMethodsData,
    getPaymentMethodsAnalytics,
  );

  return (
    <div className="space-y-6">
      {/* ── Page Header ── */}
      <section className="rounded-lg border border-brand-secondary bg-linear-to-l from-brand-secondary via-brand to-brand-secondary p-4 text-white shadow-[0_4px_12px_rgb(15_23_42/0.12)] sm:p-6 [&_p]:text-white/85 dark:border-border dark:bg-card dark:bg-linear-to-l dark:from-[color-mix(in_oklab,var(--ds-brand)_35%,var(--ds-card))] dark:via-[color-mix(in_oklab,var(--ds-brand)_15%,var(--ds-card))] dark:to-card dark:shadow-none">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="min-w-0">
            <p className="mb-1 text-sm font-medium dark:text-brand!">
              پنل مدیریت
            </p>
            <h1 className="text-[28px] leading-tight font-bold tracking-tight">
              داشبورد مدیریت
            </h1>
            <p className="mt-1 text-sm">خلاصهٔ عملکرد فروشگاه</p>
          </div>
          <div className="flex min-w-0 flex-col gap-1 border-t border-white/30 pt-3 text-sm sm:items-end sm:border-t-0 sm:border-r sm:pt-0 sm:pr-4 dark:border-brand/35">
            <span className="truncate font-semibold">{adminName}</span>
            <span className="truncate text-white/85">{adminEmail}</span>
          </div>
        </div>
      </section>

      {/* ── Primary stat cards ── */}
      <section
        aria-label="آمار کلی فروشگاه"
        className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4"
      >
        <StatCard
          title="درآمد کل (تومان)"
          value={sp(overviewStats.totalRevenue) ?? ""}
          icon={<DollarSign size={22} className="text-primary" />}
          iconBg="bg-primary/10"
          growth={overviewStats.growth.revenue}
          subtitle="نسبت به ماه گذشته"
        />
        <StatCard
          title="کل سفارشات"
          value={e2p(overviewStats.totalOrders) ?? ""}
          icon={<ShoppingBag size={22} className="text-primary" />}
          iconBg="bg-primary/10"
          growth={overviewStats.growth.orders}
          subtitle="نسبت به ماه گذشته"
        />
        <StatCard
          title="کل کاربران"
          value={e2p(overviewStats.totalUsers) ?? ""}
          icon={<Users size={22} className="text-primary" />}
          iconBg="bg-primary/10"
          growth={overviewStats.growth.users}
          subtitle="نسبت به ماه گذشته"
        />
        <StatCard
          title="کل محصولات"
          value={e2p(overviewStats.totalProducts) ?? ""}
          icon={<Package size={22} className="text-primary" />}
          iconBg="bg-primary/10"
          subtitle={`در ${e2p(overviewStats.totalCategories)} دسته‌بندی`}
        />
      </section>

      {/* ── Secondary alert cards ── */}
      <section
        aria-label="سفارش‌های نیازمند توجه"
        className="grid grid-cols-1 gap-4 sm:grid-cols-2"
      >
        <div className="flex items-center gap-4 rounded-lg border border-amber-200 bg-amber-50 p-4 dark:border-amber-800/50 dark:bg-amber-950/30 sm:p-6">
          <div className="rounded-lg bg-amber-100 p-3 dark:bg-amber-900/50">
            <Clock size={22} className="text-amber-700 dark:text-amber-300" />
          </div>
          <div>
            <p className="text-sm font-medium text-amber-800 dark:text-amber-200">
              سفارشات در انتظار
            </p>
            <p className="text-xl font-bold text-amber-900 dark:text-amber-100 sm:text-2xl">
              {e2p(overviewStats.pendingOrders)}
            </p>
          </div>
        </div>
        <div className="flex items-center gap-4 rounded-lg border border-red-200 bg-red-50 p-4 dark:border-red-800/50 dark:bg-red-950/30 sm:p-6">
          <div className="rounded-lg bg-red-100 p-3 dark:bg-red-900/50">
            <XCircle size={22} className="text-red-700 dark:text-red-300" />
          </div>
          <div>
            <p className="text-sm font-medium text-red-800 dark:text-red-200">
              سفارشات لغو شده
            </p>
            <p className="text-xl font-bold text-red-900 dark:text-red-100 sm:text-2xl">
              {e2p(overviewStats.cancelledOrders)}
            </p>
          </div>
        </div>
      </section>

      {/* ── Orders analytics ── */}
      <ChartSection
        title="آنالیز سفارشات"
        loading={orders.isLoading}
        error={orders.error}
        extra={
          <PeriodSelector
            period={orders.period}
            onChange={orders.handlePeriodChange}
            customStart={orders.customStart}
            customEnd={orders.customEnd}
            onCustomChange={orders.handleCustomChange}
          />
        }
      >
        <OrdersChart data={orders.data} />
      </ChartSection>

      {/* ── Payment methods analytics ── */}
      <ChartSection
        title="روش‌های پرداخت سفارش‌ها"
        loading={paymentMethods.isLoading}
        error={paymentMethods.error}
        extra={
          <PeriodSelector
            period={paymentMethods.period}
            onChange={paymentMethods.handlePeriodChange}
            customStart={paymentMethods.customStart}
            customEnd={paymentMethods.customEnd}
            onCustomChange={paymentMethods.handleCustomChange}
          />
        }
      >
        <PaymentMethodsChart data={paymentMethods.data} />
      </ChartSection>

      {/* ── Users analytics ── */}
      <ChartSection
        title="آنالیز کاربران"
        loading={users.isLoading}
        error={users.error}
        extra={
          <PeriodSelector
            period={users.period}
            onChange={users.handlePeriodChange}
            customStart={users.customStart}
            customEnd={users.customEnd}
            onCustomChange={users.handleCustomChange}
          />
        }
      >
        <UsersChart data={users.data} />
      </ChartSection>

      {/* ── Products & categories analytics ── */}
      <ChartSection
        title="آنالیز محصولات و دسته‌بندی‌ها"
        loading={products.isLoading}
        error={products.error}
        extra={
          <PeriodSelector
            period={products.period}
            onChange={products.handlePeriodChange}
            customStart={products.customStart}
            customEnd={products.customEnd}
            onCustomChange={products.handleCustomChange}
          />
        }
      >
        <ProductsChart data={products.data} />
      </ChartSection>

      {/* ── Coupons table ── */}
      <CouponsTable initialData={initialCoupons} />
    </div>
  );
}
