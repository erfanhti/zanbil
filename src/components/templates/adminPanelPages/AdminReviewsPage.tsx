"use client";

import { replyToReview } from "@/actions/reviewActions";
import ConfirmModal from "@/components/modules/modals/ConfirmModal";
import Pagination from "@/components/modules/Pagination";
import StyledSelect from "@/components/elements/StyledSelect";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { e2p } from "@/utils/replaceNumbers";
import { MessageSquare, Star, Trash2 } from "lucide-react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";
import toast from "react-hot-toast";

export interface AdminReview {
  _id: string;
  product: { _id: string; name: string } | null;
  user: { _id: string; name: string } | null;
  currentRating?: number | null;
  comment?: string;
  adminReply?: string;
  createdAt?: string;
  adminRepliedAt?: string | null;
}

interface AdminReviewsPageProps {
  reviews: AdminReview[];
  products: Array<{ _id: string; name: string }>;
  total: number;
  totalPages: number;
  currentPage: number;
  targetReviewId?: string;
  search: string;
  productId: string;
  rating: string;
}

export default function AdminReviewsPage(props: AdminReviewsPageProps) {
  const {
    reviews,
    products,
    total,
    totalPages,
    currentPage,
    targetReviewId,
    search,
    productId,
    rating,
  } = props;
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const [replies, setReplies] = useState<Record<string, string>>({});
  const [busyId, setBusyId] = useState<string | null>(null);

  useEffect(() => {
    if (!targetReviewId) return;
    const target = document.getElementById(`review-${targetReviewId}`);
    target?.scrollIntoView({ behavior: "smooth", block: "center" });
  }, [targetReviewId, reviews]);

  function updateFilter(key: string, value: string) {
    const params = new URLSearchParams(searchParams.toString());
    if (value) params.set(key, value);
    else params.delete(key);
    params.delete("review");
    params.set("page", "1");
    router.push(`${pathname}?${params.toString()}`);
  }

  async function submitReply(reviewId: string, currentReply = "") {
    setBusyId(reviewId);
    try {
      const result = await replyToReview(
        reviewId,
        replies[reviewId] ?? currentReply,
      );
      if (!result.success) {
        toast.error(result.message);
        return;
      }
      toast.success(result.message);
      router.refresh();
    } catch {
      toast.error("ثبت پاسخ انجام نشد. دوباره تلاش کنید.");
    } finally {
      setBusyId(null);
    }
  }

  function requestReviewDeletion(reviewId: string) {
    const params = new URLSearchParams(window.location.search);
    params.set("deleteId", reviewId);
    router.replace(`${pathname}?${params.toString()}`, { scroll: false });
  }

  const productOptions = [
    { value: "", label: "همهٔ محصولات" },
    ...products.map((product) => ({ value: product._id, label: product.name })),
  ];
  const ratingOptions = [
    { value: "", label: "همهٔ امتیازها" },
    ...[5, 4, 3, 2, 1].map((value) => ({
      value: String(value),
      label: `${e2p(value)} ستاره`,
    })),
  ];

  return (
    <section className="space-y-4" dir="rtl">
      <Card className="gap-0 border-border p-0 shadow-sm">
        <CardHeader className="border-b border-border bg-muted/30 p-4 sm:p-5">
          <CardTitle className="flex items-center gap-2 text-base font-bold text-foreground">
            <span className="flex size-9 items-center justify-center rounded-lg bg-primary/10 text-primary">
              <MessageSquare className="size-5" />
            </span>
            مدیریت نظرهای محصولات
          </CardTitle>
          <p className="text-sm text-muted-foreground">
            {e2p(total)} نظر ثبت شده است.
          </p>
        </CardHeader>

        <CardContent className="gap-0 p-4 sm:p-5">
          <form
            className="grid gap-3 rounded-lg border border-border bg-muted/20 p-3 sm:grid-cols-2 sm:p-4 lg:grid-cols-[minmax(0,1.5fr)_minmax(0,1fr)_minmax(0,0.7fr)_auto] lg:items-end"
            onSubmit={(event) => {
              event.preventDefault();
              updateFilter(
                "search",
                (
                  event.currentTarget.elements.namedItem(
                    "reviewSearch",
                  ) as HTMLInputElement
                ).value,
              );
            }}
          >
            <div className="flex min-w-0 flex-col gap-2 sm:col-span-2 lg:col-span-1">
              <Label htmlFor="review-search">جست‌وجو</Label>
              <Input
                key={search}
                id="review-search"
                name="reviewSearch"
                defaultValue={search}
                placeholder="متن نظر، محصول یا کاربر"
                className="h-11"
              />
            </div>
            <div className="flex min-w-0 flex-col gap-2">
              <Label htmlFor="review-product-filter">محصول</Label>
              <StyledSelect
                id="review-product-filter"
                value={productId}
                options={productOptions}
                onChange={(value) => updateFilter("product", value)}
                className="h-11"
              />
            </div>
            <div className="flex min-w-0 flex-col gap-2">
              <Label htmlFor="review-rating-filter">امتیاز</Label>
              <StyledSelect
                id="review-rating-filter"
                value={rating}
                options={ratingOptions}
                onChange={(value) => updateFilter("rating", value)}
                className="h-11"
              />
            </div>
            <Button type="submit" className="min-h-11 sm:col-span-2 lg:col-span-1">
              جست‌وجو
            </Button>
          </form>
        </CardContent>
      </Card>

      {reviews.length === 0 ? (
        <Alert variant="default" className="justify-items-center py-10 text-center">
          <MessageSquare className="text-muted-foreground" />
          <AlertDescription>نظری با این مشخصات پیدا نشد.</AlertDescription>
        </Alert>
      ) : (
        <div className="space-y-3">
          {reviews.map((review) => (
            <Card
              id={`review-${review._id}`}
              key={review._id}
              className={`scroll-mt-24 gap-0 border-border p-0 shadow-sm transition ${targetReviewId === review._id ? "border-warning ring-2 ring-warning/30" : ""}`}
            >
              <CardContent className="gap-4 p-4 sm:p-5">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div className="min-w-0">
                    <p className="font-semibold text-foreground">
                      {review.product?.name ?? "محصول حذف‌شده"}
                    </p>
                    <p className="mt-1 text-sm text-muted-foreground">
                      {review.user?.name ?? "کاربر حذف‌شده"}
                      {review.createdAt && (
                        <>
                          <span aria-hidden="true"> · </span>
                          {e2p(
                            new Date(review.createdAt).toLocaleDateString("fa-IR"),
                          )}
                        </>
                      )}
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    {review.currentRating ? (
                      <Badge variant="warning" aria-label={`امتیاز ${e2p(review.currentRating)} از ۵`}>
                        <Star className="fill-current" />
                        {e2p(review.currentRating)} از ۵
                      </Badge>
                    ) : (
                      <Badge variant="muted">بدون امتیاز</Badge>
                    )}
                    <Badge variant={review.adminReply ? "success" : "muted"}>
                      {review.adminReply ? "پاسخ داده‌شده" : "بدون پاسخ"}
                    </Badge>
                  </div>
                </div>

                <p className="whitespace-pre-wrap text-sm leading-7 text-foreground/90">
                  {review.comment?.trim() || "این کاربر فقط امتیاز ثبت کرده است."}
                </p>

                <div className="space-y-3 rounded-lg border border-primary/15 bg-primary/5 p-3 sm:p-4">
                  <div className="space-y-1.5">
                    <Label htmlFor={`reply-${review._id}`}>
                      پاسخ عمومی مدیر
                    </Label>
                    <Textarea
                      id={`reply-${review._id}`}
                      rows={3}
                      maxLength={1000}
                      value={replies[review._id] ?? review.adminReply ?? ""}
                      onChange={(event) =>
                        setReplies((current) => ({
                          ...current,
                          [review._id]: event.target.value,
                        }))
                      }
                      placeholder="پاسخ شما زیر نظر برای همه نمایش داده می‌شود"
                    />
                    <p className="text-xs text-muted-foreground">حداکثر ۱۰۰۰ نویسه</p>
                  </div>
                  <div className="flex flex-col-reverse gap-2 sm:flex-row sm:items-center sm:justify-between">
                    <Button
                      type="button"
                      disabled={busyId === review._id}
                      onClick={() =>
                        void submitReply(review._id, review.adminReply)
                      }
                    >
                      {busyId === review._id
                        ? "در حال ثبت…"
                        : review.adminReply
                          ? "ویرایش پاسخ و ارسال اعلان"
                          : "ثبت پاسخ و ارسال اعلان"}
                    </Button>
                    <Button
                      type="button"
                      variant="destructive"
                      disabled={busyId === review._id}
                      onClick={() => requestReviewDeletion(review._id)}
                    >
                      <Trash2 className="size-4" />
                      حذف نظر
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      {totalPages > 1 && (
        <Pagination currentPage={currentPage} totalPages={totalPages} />
      )}
      <ConfirmModal actionType="review" />
    </section>
  );
}
