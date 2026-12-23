"use client";

import { useEffect, useRef, useState } from "react";
import { Users, Package, Truck, ThumbsUp } from "lucide-react";
import { e2p } from "@/utils/replaceNumbers";
import type { LucideIcon } from "lucide-react";

interface Stat {
  icon: LucideIcon;
  value: number;
  suffix: string;
  label: string;
}

const STATS: Stat[] = [
  {
    icon: Users,
    value: 10000,
    suffix: "+",
    label: "مشتری راضی",
  },
  {
    icon: Package,
    value: 5000,
    suffix: "+",
    label: "محصول متنوع",
  },
  {
    icon: Truck,
    value: 25000,
    suffix: "+",
    label: "سفارش ارسال‌شده",
  },
  {
    icon: ThumbsUp,
    value: 98,
    suffix: "٪",
    label: "رضایت مشتریان",
  },
];

const DURATION = 1500;

function useCountUp(target: number, start: boolean): number {
  const [value, setValue] = useState(0);

  useEffect(() => {
    if (!start) return;

    let startTime: number | null = null;
    let frameId: number;

    const step = (timestamp: number) => {
      if (!startTime) startTime = timestamp;
      const progress = Math.min((timestamp - startTime) / DURATION, 1);
      // easeOutQuad برای حس نرم‌تر در انتهای انیمیشن
      const eased = 1 - (1 - progress) * (1 - progress);
      setValue(Math.floor(eased * target));

      if (progress < 1) frameId = requestAnimationFrame(step);
      else setValue(target);
    };

    frameId = requestAnimationFrame(step);
    return () => cancelAnimationFrame(frameId);
  }, [start, target]);

  return value;
}

interface StatItemProps {
  stat: Stat;
  start: boolean;
}

interface StatsCounterSectionProps {
  animate?: boolean;
}

function StatItem({ stat, start, animate }: StatItemProps & { animate: boolean }) {
  const count = useCountUp(stat.value, start);
  const displayedCount = start && animate ? count : stat.value;
  const Icon = stat.icon;

  return (
    <div className="flex flex-col items-center gap-3 text-center p-5">
      <div className="flex size-14 items-center justify-center rounded-xl bg-accent text-accent-foreground">
        <Icon aria-hidden="true" className="size-7" />
      </div>
      <p className="text-3xl font-black text-primary md:text-4xl">
        {e2p(displayedCount)}
        {stat.suffix}
      </p>
      <p className="text-sm font-medium text-muted-foreground">
        {stat.label}
      </p>
    </div>
  );
}

export default function StatsCounterSection({ animate = true }: StatsCounterSectionProps) {
  const ref = useRef<HTMLElement | null>(null);
  const [start, setStart] = useState(false);

  useEffect(() => {
    if (!animate) return;
    const node = ref.current;
    if (!node) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setStart(true);
          observer.unobserve(node);
        }
      },
      { threshold: 0.3 },
    );

    observer.observe(node);
    return () => observer.disconnect();
  }, [animate]);

  return (
    <section
      ref={ref}
      className="rounded-xl border border-border bg-card text-card-foreground shadow-sm"
    >
      <div className="grid grid-cols-2 divide-x divide-y divide-border md:grid-cols-4 md:divide-y-0">
        {STATS.map((stat) => (
          <StatItem key={stat.label} stat={stat} start={start} animate={animate} />
        ))}
      </div>
    </section>
  );
}
