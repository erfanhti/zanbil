"use client";
import Link from "next/link";
import { Star, ChevronLeft } from "lucide-react";
import { sp, e2p } from "@/utils/replaceNumbers";
import { getProductPricing } from "@/utils/productPricing";
import { useDiscountClock } from "@/hooks/useDiscountClock";
import ProductImageGallery from "./ProductImageGallery";
import ProductPurchaseActions from "./ProductPurchaseActions";
import RelatedProducts from "./RelatedProducts";
import TrustBadges from "./TrustBadges";
import TabSectionsClient from "./TabSectionsClient";
import ShareProductButton from "@/components/elements/ShareProductButton";
import AddToWishlistButton from "@/components/modules/mainPage/AddToWishlistButton";
import TrackProductView from "@/components/modules/mainPage/TrackProductView";
import { IProduct } from "@/models/Product";
import { IReview } from "@/models/Review";
import DiscountCountdown from "@/components/modules/mainPage/DiscountCountdown";
import { isDiscountActive } from "@/utils/productPricing";
import { Badge } from "@/components/ui/badge";

interface ProductReview extends Omit<IReview, "user" | "createdAt" | "updatedAt" | "adminRepliedAt"> {
  user: {
    _id: string;
    name: string;
  };
  createdAt?: string;
  adminReply?: string;
  adminRepliedAt?: string | null;
}

interface RelatedProduct extends Omit<IProduct, "category"> {
  category: {
    _id: string;
    name: string;
  };
}

interface HomeProduct extends Omit<IProduct, "category"> {
  category: {
    _id: string;
    name: string;
  };
}

interface HomeProductDetailProps {
  product: HomeProduct;
  initialInCart: boolean;
  currentUserId?: string;
  productReviews: ProductReview[];
  productRatings: Array<{ rating: number }>;
  currentUserRating: number;
  initialIsFavorite: boolean;
  relatedProducts: RelatedProduct[];
}

export default function HomeProductDetail({
  product,
  initialInCart,
  currentUserId,
  productReviews,
  productRatings,
  currentUserRating,
  initialIsFavorite,
  relatedProducts,
}: HomeProductDetailProps) {
  const skuFormatted = product.sku
    ? `SKU-${String(product.sku).padStart(5, "0")}`
    : null;

  const pricingNow = useDiscountClock(product.discountEndsAt);
  const hasActiveDiscount = isDiscountActive(product, pricingNow);
  const pricing = getProductPricing(product, pricingNow);
  const savedAmount =
    hasActiveDiscount
      ? Math.round((product.price * product.discount) / 100)
      : 0;

  return (
    <div className="container mx-auto my-4 space-y-8 rounded-xl border border-border bg-background p-4 text-foreground shadow-sm sm:p-6">
      {/* ثبت بازدید محصول در localStorage (بدون رندر UI) */}
      <TrackProductView product={product} />

      {/* Breadcrumb */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <nav className="flex min-w-0 items-center gap-1 text-sm text-muted-foreground">
          <Link href="/" className="shrink-0 rounded-sm transition-colors hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring motion-reduce:transition-none">
            خانه
          </Link>
          <ChevronLeft size={14} aria-hidden="true" className="shrink-0" />
          <Link
            href="/filter"
            className="shrink-0 rounded-sm transition-colors hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring motion-reduce:transition-none"
          >
            محصولات
          </Link>
          {product.category?.name && (
            <>
              <ChevronLeft size={14} aria-hidden="true" className="shrink-0" />
              <Link
                href={`/filter?category=${product.category._id}`}
                className="shrink-0 rounded-sm transition-colors hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring motion-reduce:transition-none"
              >
                {product.category.name}
              </Link>
            </>
          )}
          <ChevronLeft size={14} aria-hidden="true" className="shrink-0" />
          <span className="truncate font-medium text-foreground">
            {product.name}
          </span>
        </nav>
        <div className="grid grid-cols-2 gap-2 self-start sm:self-auto">
          <AddToWishlistButton
            productId={product._id}
            userId={currentUserId}
            initialIsFavorite={initialIsFavorite}
          />
          <ShareProductButton />
        </div>
      </div>

      {/* Hero: Image + Info */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8">
        {/* Left: Image Gallery */}
        <div className="lg:col-span-5">
          <div className="sticky top-24">
            <ProductImageGallery
              images={product.images}
              productName={product.name}
              discount={product.discount}
              discountEndsAt={product.discountEndsAt}
            />
          </div>
        </div>

        {/* Right: Product Info */}
        <div className="lg:col-span-7 flex flex-col space-y-4 justify-between gap-4 lg:gap-0">
          {/* Badges / Tags */}
          <div className="flex flex-wrap gap-2">
            {product.category?.name && (
              <Link
                href={`/filter?category=${product.category._id}`}
                className="rounded-full bg-secondary px-3 py-1 text-xs font-medium text-secondary-foreground transition-colors hover:bg-brand-secondary hover:text-primary-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring motion-reduce:transition-none"
              >
                {product.category.name}
              </Link>
            )}
            {product.brand && (
              <span className="rounded-full bg-muted px-3 py-1 text-xs font-medium text-muted-foreground">
                {product.brand}
              </span>
            )}
            {product.discount > 0 && (
              <Badge variant="accent" className="rounded-full px-3 py-1 text-xs font-bold">
                ویژه
              </Badge>
            )}
          </div>

          {/* Title */}
          <h1 className="text-2xl font-black leading-tight text-foreground sm:text-3xl">
            {product.name}
          </h1>

          {/* Meta: Rating + SKU */}
          <div className="flex flex-wrap items-center gap-4 text-sm">
            {/* Rating */}
            <div className="flex items-center gap-2">
              <div className="flex gap-0.5">
                {[1, 2, 3, 4, 5].map((s) => (
                  <Star
                    key={s}
                    size={15}
                    className={
                      s <= Math.round(product.rating)
                        ? "fill-warning-soft text-warning-soft"
                        : "text-muted-foreground"
                    }
                    aria-hidden="true"
                  />
                ))}
              </div>
              <span className="font-bold text-foreground">
                {e2p(product.rating)}
              </span>
              <span className="text-muted-foreground">
                ({e2p(product.numReviews)} رأی)
              </span>
            </div>

            {/* Divider */}
            <span aria-hidden="true" className="text-border">|</span>

            {/* Brand */}
            {product.brand && (
              <span className="text-muted-foreground">
                برند:{" "}
                <span className="font-semibold text-foreground">
                  {product.brand}
                </span>
              </span>
            )}

            {skuFormatted && (
              <>
                <span aria-hidden="true" className="text-border">|</span>
                <span className="font-mono text-xs text-muted-foreground">
                  {skuFormatted}
                </span>
              </>
            )}
          </div>

          {/* Price Section */}
          <div className="rounded-lg border border-border bg-muted/60 p-5">
            {product.stock === 0 ? (
              <p className="text-lg font-bold text-muted-foreground">--- ناموجود ---</p>
            ) : (
              <div className="space-y-2">
                {hasActiveDiscount && (
                  <div className="flex items-center gap-3">
                    <span className="text-lg text-muted-foreground line-through">
                      {sp(product.price)} تومان
                    </span>
                    <Badge variant="accent" className="rounded-full px-2.5 py-0.5 text-sm font-bold">
                      {e2p(product.discount)}٪ تخفیف
                    </Badge>
                  </div>
                )}
                <div className="flex items-baseline gap-2">
                  <span className="text-4xl font-black text-primary">
                    {sp(pricing.finalPrice)}
                  </span>
                  <span className="text-lg text-muted-foreground">
                    تومان
                  </span>
                </div>
                {hasActiveDiscount && product.discountEndsAt && (
                  <DiscountCountdown
                    endsAt={product.discountEndsAt}
                    variant="card"
                    className="mt-2"
                  />
                )}
                {savedAmount > 0 && (
                  <p className="text-sm font-medium text-success">
                    🎉 {sp(savedAmount)} تومان سود شما از این خرید !
                  </p>
                )}
              </div>
            )}
          </div>

          {/* Key Features from specs (first 4) */}
          {product.specs && product.specs.length > 0 && (
            <div className="grid grid-cols-2 gap-4">
              {product.specs.slice(0, 4).map((spec, i) => (
                <div
                  key={i}
                  className="flex flex-col gap-1 rounded-lg border border-border bg-muted/40 p-3"
                >
                  <span className="text-xs text-muted-foreground">
                    {spec.key}
                  </span>
                  <span className="truncate text-sm font-bold text-foreground">
                    {spec.value}
                  </span>
                </div>
              ))}
            </div>
          )}

          {/* Purchase Actions */}
          <ProductPurchaseActions
            product={product}
            initialInCart={initialInCart}
          />
        </div>
      </div>

      {/* Trust Badges full */}
      <section>
        <TrustBadges />
      </section>

      {/* Tab sections: Description + Specs + Reviews */}

      <TabSectionsClient
        product={product}
        userId={currentUserId}
        productId={product._id}
        reviews={productReviews}
        ratings={productRatings}
        currentUserRating={currentUserRating}
        rating={product.rating}
      />

      {/* Related Products */}
      {relatedProducts && relatedProducts.length > 0 && (
        <RelatedProducts products={relatedProducts} />
      )}
    </div>
  );
}
