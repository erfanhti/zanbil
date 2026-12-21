"use client";

import { useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import { FileText, Settings2, MessageSquare } from "lucide-react";
import { e2p } from "@/utils/replaceNumbers";
import ProductSpecsTable from "./ProductSpecsTable";
import ProductReviewsSection, {
  type ProductReview,
} from "./ProductReviewsSection";
import type { IProduct } from "@/models/Product";
import { Badge } from "@/components/ui/badge";

export type TabProduct = Omit<IProduct, "category"> & {
  category: {
    _id: string;
    name: string;
  };
};

interface TabSectionsClientProps {
  product: TabProduct;
  userId?: string;
  productId: string;
  reviews: ProductReview[];
  ratings: Array<{ rating: number }>;
  currentUserRating: number;
  rating: number;
}

const TABS = [
  {
    id: "specs",
    label: "مشخصات",
    icon: Settings2,
  },
  {
    id: "desc",
    label: "توضیحات",
    icon: FileText,
  },
  {
    id: "reviews",
    label: "نظرات",
    icon: MessageSquare,
  },
] as const;

type TabId = (typeof TABS)[number]["id"];

export default function TabSectionsClient({
  product,
  userId,
  productId,
  reviews,
  ratings,
  currentUserRating,
  rating,
}: TabSectionsClientProps) {
  const searchParams = useSearchParams();
  const [activeTab, setActiveTab] = useState<TabId>("specs");
  useEffect(() => {
    if (searchParams.has("review")) setActiveTab("reviews");
  }, [searchParams]);

  const reviewsCount = reviews.length;

  return (
    <div className="overflow-hidden rounded-xl border border-border bg-card text-card-foreground shadow-sm">
      {/* Tab bar */}
      <div className="flex overflow-x-auto border-b border-border scrollbar-none">
        {TABS.map((tab) => {
          const isActive = activeTab === tab.id;

          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              className={`flex shrink-0 items-center gap-2 whitespace-nowrap border-b-2 px-4 py-4 text-sm font-bold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring motion-reduce:transition-none ${
                isActive
                  ? "border-primary text-primary"
                  : "border-transparent text-muted-foreground hover:text-foreground"
              }`}
            >
              <tab.icon aria-hidden="true" size={16} />

              {tab.label}

              {tab.id === "reviews" && reviewsCount > 0 && (
                <Badge variant="muted" className="h-5 px-2 text-xs font-bold">
                  {e2p(reviewsCount)}
                </Badge>
              )}
            </button>
          );
        })}
      </div>

      <div className="p-3 sm:p-4">
        {/* Description */}
        <div className={activeTab === "desc" ? "block" : "hidden"}>
          <div className="prose prose-sm max-w-none leading-8 text-foreground dark:prose-invert">
            <p>{product.description}</p>
          </div>
        </div>

        {/* Specs */}
        <div className={activeTab === "specs" ? "block" : "hidden"}>
          <ProductSpecsTable
            specs={product.specs}
            brand={product.brand}
            category={product.category}
            sku={product.sku}
          />
        </div>

        {/* Reviews */}
        <div className={activeTab === "reviews" ? "block" : "hidden"}>
          <ProductReviewsSection
            productId={productId}
            userId={userId}
            initialReviews={reviews}
            ratings={ratings}
            currentUserRating={currentUserRating}
            targetReviewId={searchParams.get("review") ?? undefined}
            rating={rating}
            reviewCount={product.numReviews}
            commentCount={reviewsCount}
          />
        </div>
      </div>
    </div>
  );
}
