import Link from "next/link";
import { Grid3x3 } from "lucide-react";

interface Category {
  name: string;
  _id: string;
}

interface QuickCategoriesProps {
  categories: Category[];
}

function QuickCategories({ categories }: QuickCategoriesProps) {
  if (!categories || categories.length === 0) return null;

  return (
    <section>
      <div className="mb-5 flex items-center gap-2">
        <span
          aria-hidden="true"
          className="h-6 w-1.5 rounded-full bg-brand-accent"
        />
        <h2 className="text-lg font-black text-foreground md:text-xl">
          دسته‌بندی‌ها
        </h2>
      </div>

      <div className="flex snap-x snap-mandatory gap-3 overflow-x-auto pb-2 scrollbar-none sm:grid sm:grid-cols-4 sm:gap-4 sm:overflow-visible sm:pb-0 md:grid-cols-6 lg:grid-cols-7">
        {categories.map((cat) => (
          <Link
            key={cat._id}
            href={`/filter?category=${cat._id}`}
            className="group flex w-28 shrink-0 snap-start flex-col items-center gap-2.5 rounded-xl border border-border bg-card p-4 text-card-foreground transition-[border-color,box-shadow,transform] duration-200 hover:-translate-y-0.5 hover:border-brand-accent/50 hover:shadow-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background motion-reduce:transform-none motion-reduce:transition-none sm:w-auto"
          >
            <div className="flex size-12 items-center justify-center rounded-xl bg-accent text-accent-foreground transition-transform duration-200 group-hover:scale-105 motion-reduce:transform-none motion-reduce:transition-none">
              <Grid3x3 className="w-5 h-5" />
            </div>
            <span className="line-clamp-1 text-center text-xs font-medium text-card-foreground md:text-sm">
              {cat.name}
            </span>
          </Link>
        ))}
      </div>
    </section>
  );
}

export default QuickCategories;
