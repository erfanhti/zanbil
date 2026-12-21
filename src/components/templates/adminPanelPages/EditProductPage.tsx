"use client";
import { useActionState, useEffect, useId, useState } from "react";
import InputList from "@/components/modules/adminPanel/InputList";
import InputText from "@/components/modules/adminPanel/InputText";
import SpecList from "@/components/modules/adminPanel/SpecList";
import InputError from "@/components/elements/InputError";
import { editProduct, type ProductActionState } from "@/actions/productActions";
import { v4 as uuidv4 } from "uuid";
import { useRouter } from "next/navigation";
import type { ICategory } from "@/models/Category";
import type { IProduct } from "@/models/Product";
import { useActionToast } from "@/hooks/useActionToast";
import { Loader2, PackageCheck } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";

interface EditProductPageProps {
  product: IProduct;
  categoryList: ICategory[];
}

interface SpecRow {
  id: string;
  key: string;
  value: string;
}
interface ImageLink {
  id: string;
  url: string;
}

const initialState: ProductActionState = {
  success: false,
  message: "",
  errors: {},
  actionId: null,
};

function EditProductPage({ product, categoryList }: EditProductPageProps) {
  const [state, formAction, isPending] = useActionState<
    ProductActionState,
    FormData
  >(editProduct, initialState);
  const router = useRouter();
  const initialRowsId = useId();

  const [specRows, setSpecRows] = useState<SpecRow[]>([
    { id: `${initialRowsId}-spec`, key: "", value: "" },
  ]);
  const [imageLinks, setImageLinks] = useState<ImageLink[]>([
    { id: `${initialRowsId}-image`, url: "" },
  ]);

  useEffect(() => {
    if (product.images.length > 0) setImageLinks(product.images);
    if (product.specs.length > 0) setSpecRows(product.specs);
  }, [product.images, product.specs]);

  useActionToast(state, 1500);

  useEffect(() => {
    if (state?.success === true && state?.message) {
      const timer = setTimeout(() => router.push("/panel/products"), 1600);
      return () => clearTimeout(timer);
    }
  }, [state]);

  return (
    <div className="mx-auto w-full max-w-6xl" dir="rtl">
      <Card className="gap-0 overflow-hidden border-border p-0 shadow-sm">
        <CardHeader className="border-b border-border bg-muted/30 p-4 sm:p-6">
          <CardTitle className="flex items-center gap-3 text-xl font-bold text-foreground sm:text-2xl">
            <span className="flex size-10 items-center justify-center rounded-lg bg-primary/10 text-primary">
              <PackageCheck className="size-5" />
            </span>
            ویرایش محصول
          </CardTitle>
          <CardDescription className="truncate">{product.name}</CardDescription>
        </CardHeader>

        <CardContent className="gap-0 p-0">
        <form action={formAction} className="space-y-7 p-4 sm:space-y-9 sm:p-6 lg:p-8">
          <section className="space-y-4">
            <h3 className="flex items-center gap-2 text-base font-bold text-foreground">
              <span className="h-5 w-1 rounded-full bg-primary" />
              مشخصات کلی
            </h3>
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2 md:gap-5">
              <input type="hidden" name="id" value={product._id} />
              <div className="space-y-2">
                <InputText
                  name="name"
                  type="text"
                  id="name"
                  placeholder="مثلاً: گوشی سامسونگ S24"
                  label="عنوان محصول"
                  defaultValue={product.name}
                />
                <InputError error={state?.errors?.name} />
              </div>
              <div className="space-y-2">
                <InputText
                  type="select"
                  name="category"
                  categoryList={categoryList}
                  label="دسته بندی"
                  id="category"
                  defaultValue={product.category.toString()}
                />

                <InputError error={state?.errors?.category} />
              </div>
              <div className="space-y-2 md:col-span-2">
                <InputText
                  type="textarea"
                  name="description"
                  rows={3}
                  id="description"
                  placeholder="توضیحات کامل محصول..."
                  label="توضیحات"
                  defaultValue={product.description}
                />
                <InputError error={state?.errors?.description} />
              </div>
            </div>
          </section>

          <Separator />

          {/* بخش دوم: قیمت و انبار */}
          <section className="space-y-4">
            <h3 className="flex items-center gap-2 text-base font-bold text-foreground">
              <span className="h-5 w-1 rounded-full bg-primary" />
              قیمت و موجودی
            </h3>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
              <div>
                <InputText
                  type="number"
                  name="price"
                  label="قیمت اصلی (تومان)"
                  placeholder="قیمت به تومان"
                  id="price"
                  defaultValue={product.price}
                />
                <InputError error={state?.errors?.price} />
              </div>
              <div>
                <InputText
                  type="text"
                  name="brand"
                  id="brand"
                  label="برند"
                  placeholder="برند محصول"
                  defaultValue={product.brand}
                />
                <InputError error={state?.errors?.brand} />
              </div>

              <div>
                <InputText
                  type="number"
                  name="stock"
                  id="stock"
                  label="تعداد موجودی"
                  placeholder="تعداد موجود از این محصول"
                  defaultValue={product.stock}
                />
                <InputError error={state?.errors?.stock} />
              </div>
              <div>
                <InputText
                  type="number"
                  name="discount"
                  label="درصد تخفیف"
                  placeholder="قیمت با تخفیف"
                  id="discount"
                  defaultValue={product.discount}
                />
                <InputError error={state?.errors?.discount} />
              </div>
              <div>
                <InputText
                  type="select"
                  name="discountDurationHours"
                  label="مدت اعتبار تخفیف"
                  id="discountDurationHours"
                  defaultValue={product.discountDurationHours ?? 0}
                />
                <InputError error={state?.errors?.discountDurationHours} />
              </div>
              <div>
                <InputText
                  type="select"
                  name="isActive"
                  label="وضعیت نمایش"
                  id="isActive"
                  defaultValue={product.isActive.toString()}
                />
                <InputError error={state?.errors?.isActive} />
              </div>
            </div>
          </section>

          <Separator />

          {/* بخش سوم: رسانه و ویژگی‌ها */}
          <div className="grid grid-cols-1 gap-4 xl:grid-cols-2">
            <section className="min-w-0 rounded-lg border border-border bg-muted/20 p-3 sm:p-4">
              <InputList
                imageLinks={imageLinks}
                setImageLinks={setImageLinks}
              />
              <InputError error={state?.errors?.images} />
            </section>
            <section className="min-w-0 rounded-lg border border-border bg-muted/20 p-3 sm:p-4">
              <SpecList
                specRows={specRows}
                setSpecRows={setSpecRows}
              />
              <InputError error={state?.errors?.specs} />
            </section>
          </div>

          <Button
            type="submit"
            disabled={isPending}
            className="min-h-12 w-full font-bold"
          >
            {isPending ? (
              <>
                <Loader2 className="size-4 animate-spin" />
                در حال ذخیرهٔ تغییرات
              </>
            ) : (
              "ثبت و ویرایش محصول"
            )}
          </Button>
        </form>
        </CardContent>
      </Card>
    </div>
  );
}

export default EditProductPage;
