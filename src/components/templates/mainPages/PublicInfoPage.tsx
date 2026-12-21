import type { LucideIcon } from "lucide-react";
import type { ReactNode } from "react";
import { Card } from "@/components/ui/card";

interface PublicInfoPageProps {
  eyebrow: string;
  title: string;
  description: string;
  icon: LucideIcon;
  children: ReactNode;
  designSystem?: boolean;
}

export default function PublicInfoPage({
  eyebrow,
  title,
  description,
  icon: Icon,
  children,
  designSystem = false,
}: PublicInfoPageProps) {
  return (
    <section className="min-h-[calc(100vh-180px)] px-4 py-10 sm:py-16">
      <div className="mx-auto max-w-5xl">
        <div className="mb-10 text-center">
          <div className={`mx-auto mb-5 flex size-16 items-center justify-center rounded-lg ${designSystem ? "bg-primary/10 text-primary" : "rounded-2xl bg-sky-100 text-sky-600 dark:bg-sky-950/60 dark:text-sky-400"}`}>
            <Icon size={32} strokeWidth={1.8} />
          </div>
          <p className={`mb-3 text-sm font-semibold ${designSystem ? "text-primary" : "font-bold text-sky-600 dark:text-sky-400"}`}>
            {eyebrow}
          </p>
          <h1 className={`mb-4 text-3xl font-bold sm:text-4xl ${designSystem ? "text-foreground" : "font-black text-gray-900 dark:text-white"}`}>
            {title}
          </h1>
          <p className={`mx-auto max-w-2xl leading-8 ${designSystem ? "text-muted-foreground" : "text-gray-600 dark:text-gray-300"}`}>
            {description}
          </p>
        </div>
        {designSystem ? (
          <Card className="rounded-lg p-4 sm:p-6">{children}</Card>
        ) : (
          <div className="rounded-3xl border border-gray-200 bg-white p-6 shadow-sm dark:border-gray-800 dark:bg-gray-900 sm:p-10">
            {children}
          </div>
        )}
      </div>
    </section>
  );
}
