"use client";

import { useEffect, useRef, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Star, MessageSquare } from "lucide-react";
import { submitReview } from "@/actions/reviewActions";
import toast from "react-hot-toast";
import { e2p } from "@/utils/replaceNumbers";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";

export interface ProductReview {
  _id: string;
  user: {
    _id: string;
    name: string;
  };
  comment?: string;
  createdAt?: string;
  adminReply?: string;
  adminRepliedAt?: string | null;
}

interface ProductReviewsSectionProps {
  productId: string;
  userId?: string;
  initialReviews: ProductReview[];
  rating: number;
  reviewCount: number;
  targetReviewId?: string;
  ratings: Array<{ rating: number }>;
  currentUserRating: number;
  commentCount: number;
}

export default function ProductReviewsSection({
  productId,
  userId,
  initialReviews,
  rating,
  reviewCount,
  targetReviewId,
  ratings,
  currentUserRating,
  commentCount,
}: ProductReviewsSectionProps) {
  const [starHover, setStarHover] = useState<number>(0);
  const [selectedRating, setSelectedRating] = useState<number>(currentUserRating);

  const formRef = useRef<HTMLFormElement>(null);

  const [isPending, startTransition] = useTransition();
  const router = useRouter();
  const reviews = initialReviews;

  useEffect(() => {
    if (!targetReviewId) return;
    const target = document.getElementById(`product-review-${targetReviewId}`);
    target?.scrollIntoView({ behavior: "smooth", block: "center" });
  }, [targetReviewId, reviews]);

  useEffect(() => setSelectedRating(currentUserRating), [currentUserRating]);

  // تعداد نظرات بر اساس امتیاز
  const dist = [5, 4, 3, 2, 1].map((star) => ({
    star,
    count: ratings.filter((item) => item.rating === star).length,
  }));

  const totalForDist = ratings.length;

  const formAction = async (formData: FormData): Promise<void> => {
    if (!userId) {
      toast.error("لطفا ابتدا وارد شوید");
      return;
    }

    if (selectedRating === 0) {
      toast.error("لطفاً امتیاز انتخاب کنید");
      return;
    }

    const commentValue = formData.get("comment");

    const comment = typeof commentValue === "string" ? commentValue : "";

    // مقدار امتیاز را قبل از reset نگه می‌داریم
    const ratingToSubmit = selectedRating;

    startTransition(async () => {
      const res = await submitReview(
        productId,
        userId,
        ratingToSubmit,
        comment,
      );

      if (res.success) {
        toast.success(res.message);
        setStarHover(0);
        formRef.current?.reset();
        router.refresh();
      } else {
        toast.error(res.message);
      }
    });
  };

  const totalReviews = reviewCount;

  return (
    <div className="space-y-6">
      {/* Rating Summary */}
      {totalReviews > 0 && (
        <Card className="rounded-lg border-border p-4 sm:p-6">
          <div className="flex flex-col sm:flex-row gap-6 items-center">
            {/* Overall score */}
            <div className="flex min-w-35 shrink-0 flex-col items-center justify-center rounded-lg bg-primary/10 p-4 text-center">
              <span className="text-5xl font-black text-primary">
                {e2p(rating.toFixed(1))}
              </span>

              <div className="flex gap-0.5 mt-2">
                {[1, 2, 3, 4, 5].map((s) => (
                  <Star
                    key={s}
                    size={16}
                    className={
                      s <= Math.round(rating)
                        ? "fill-warning-soft text-warning-soft"
                        : "text-muted-foreground"
                    }
                    aria-hidden="true"
                  />
                ))}
              </div>

              <span className="mt-2 text-xs text-muted-foreground">
                بر اساس {e2p(totalReviews)} رأی
              </span>
            </div>

            {/* Distribution */}
            <div className="flex-1 space-y-2 w-full">
              {dist.map(({ star, count }) => {
                const pct = totalForDist > 0 ? (count / totalForDist) * 100 : 0;

                return (
                  <div key={star} className="flex items-center gap-3">
                    <div className="flex w-16 shrink-0 items-center gap-1">
                      <span className="text-sm text-muted-foreground">
                        {e2p(star)}
                      </span>

                      <Star
                        size={12}
                        className="fill-warning-soft text-warning-soft"
                        aria-hidden="true"
                      />
                    </div>

                    <div className="h-2 flex-1 overflow-hidden rounded-full bg-muted" aria-hidden="true">
                      <div
                        className="h-full rounded-full bg-warning-soft transition-all duration-500 motion-reduce:transition-none"
                        style={{
                          width: `${pct}%`,
                        }}
                      />
                    </div>

                    <span className="w-5 shrink-0 text-left text-xs text-muted-foreground">
                      {e2p(count)}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>
        </Card>
      )}

      {/* Submit Review Form */}
      <Card className="gap-0 rounded-lg border-border p-4">
        <h3 className="mb-4 flex items-center gap-2 font-bold text-foreground">
          <MessageSquare aria-hidden="true" size={18} className="text-primary" />
          ثبت امتیاز و دیدگاه
        </h3>
        <p className="mb-4 text-xs leading-6 text-muted-foreground">
          برای هر محصول یک امتیاز دارید که با انتخاب دوباره به‌روزرسانی می‌شود؛ دیدگاه‌های متنی را می‌توانید هرچند بار بخواهید ثبت کنید.
        </p>

        <form
          ref={formRef}
          id="review-form-new"
          action={formAction}
          className="space-y-4"
        >
          {/* Star selector */}
          <div>
            <Label className="mb-2 block text-sm text-muted-foreground">
              امتیاز شما:
            </Label>

            <div className="flex gap-1">
              {[1, 2, 3, 4, 5].map((s) => (
                <Button
                  variant="ghost"
                  size="icon"
                  type="button"
                  key={s}
                  onClick={() => setSelectedRating(s)}
                  onMouseEnter={() => setStarHover(s)}
                  onMouseLeave={() => setStarHover(0)}
                  aria-label={`امتیاز ${e2p(s)} از ۵`}
                  aria-pressed={selectedRating === s}
                  className="size-11 rounded-lg text-warning-soft hover:bg-warning/10 hover:text-warning-soft"
                >
                  <Star
                    size={28}
                    className={`size-7 transition-colors ${
                      s <= (starHover || selectedRating)
                        ? "fill-warning-soft text-warning-soft"
                        : "text-muted-foreground"
                    }`}
                    aria-hidden="true"
                  />
                </Button>
              ))}
            </div>
          </div>

          {/* Comment */}
          <div>
            <Label
              htmlFor="comment"
              className="mb-2 block text-sm text-muted-foreground"
            >
              دیدگاه (اختیاری):
            </Label>

            <Textarea
              name="comment"
              id="comment"
              rows={3}
              placeholder="تجربه خرید خود را بنویسید..."
              className="resize-none"
            />
          </div>

          {/* Submit */}
          <Button
            variant="default"
            type="submit"
            disabled={isPending || selectedRating === 0}
            className="h-11 gap-2 rounded-lg px-6 text-sm font-bold"
          >
            {isPending ? (
              <>
                <span aria-hidden="true" className="size-4 animate-spin rounded-full border-2 border-primary-foreground/30 border-t-primary-foreground motion-reduce:animate-none" />
                در حال ارسال...
              </>
            ) : (
              "ثبت دیدگاه"
            )}
          </Button>
        </form>
      </Card>

      {/* Reviews List */}
      {commentCount > 0 ? (
        <div className="space-y-3">
          {reviews.map((rev) => (
            <div
              id={`product-review-${rev._id}`}
              key={rev._id}
              className={`scroll-mt-24 rounded-lg border bg-card p-4 text-card-foreground transition-colors sm:p-5 motion-reduce:transition-none ${targetReviewId === rev._id ? "border-warning-soft ring-2 ring-warning-soft/30" : "border-border"}`}
            >
              <div className="flex items-start gap-3">
                {/* Avatar */}
                <div aria-hidden="true" className="flex size-10 shrink-0 items-center justify-center rounded-full bg-primary text-sm font-bold text-primary-foreground">
                  {(rev.user?.name || "؟")[0]}
                </div>

                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between flex-wrap gap-2 mb-1">
                    <span className="text-sm font-bold text-foreground">
                      {rev.user?.name || "کاربر ناشناس"}
                    </span>

                    <span className="text-xs text-muted-foreground">
                      {rev.createdAt
                        ? e2p(
                            new Date(rev.createdAt).toLocaleDateString("fa-IR"),
                          )
                        : ""}
                    </span>
                  </div>

                  {/* Comment */}
                  {rev.comment?.trim() && (
                    <p className="text-sm leading-relaxed text-foreground">
                      {rev.comment}
                    </p>
                  )}
                  {rev.adminReply && (
                    <div className="mt-4 rounded-lg border-r-4 border-primary bg-primary/5 p-4">
                      <p className="mb-1 text-xs font-bold text-primary">پاسخ مدیر</p>
                      <p className="whitespace-pre-wrap text-sm leading-relaxed text-foreground">{rev.adminReply}</p>
                      {rev.adminRepliedAt && <p className="mt-2 text-xs text-muted-foreground">{e2p(new Date(rev.adminRepliedAt).toLocaleDateString("fa-IR"))}</p>}
                    </div>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <Card className="items-center gap-0 border-border py-12 text-center">
          <MessageSquare aria-hidden="true" className="mx-auto mb-3 size-10 text-muted-foreground" />

          <p className="text-sm text-muted-foreground">هنوز دیدگاهی ثبت نشده است</p>

          <p className="mt-1 text-xs text-muted-foreground">
            اولین نفری باشید که نظر می‌دهد!
          </p>
        </Card>
      )}
    </div>
  );
}
