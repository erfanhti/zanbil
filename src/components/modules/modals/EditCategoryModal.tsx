"use client";

import InputError from "@/components/elements/InputError";
import { Loader2 } from "lucide-react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useActionState, useEffect } from "react";
import {
  type CategoryActionState,
  editCategory,
} from "@/actions/categoryActions";
import type { ICategory } from "@/models/Category";
import { flattenCategoryOptions } from "@/utils/categoryTree";
import { useActionToast } from "@/hooks/useActionToast";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

interface EditCategoryModalProps {
  categoryList: ICategory[];
  allCategories: ICategory[];
}

const initialState: CategoryActionState = {
  success: false,
  message: "",
  actionId: null,
};

function EditCategoryModal({
  categoryList,
  allCategories,
}: EditCategoryModalProps) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  const [state, formAction, isPending] = useActionState<
    CategoryActionState,
    FormData
  >(editCategory, initialState);

  const categoryId = searchParams.get("categoryId");

  const category = categoryList?.find((i) => i._id === categoryId);

  useActionToast(state, 1500);

  useEffect(() => {
    if (state.success === true && state.message) {
      closeModal();
    }
  }, [state]);

  const closeModal = () => {
    const params = new URLSearchParams(searchParams);
    params.delete("categoryId");
    router.replace(`${pathname}?${params.toString()}`, { scroll: false });
  };

  if (!categoryId) return null;

  return (
    <Dialog
      open
      onOpenChange={(open) => {
        if (!open && !isPending) closeModal();
      }}
    >
      <DialogContent className="max-h-[calc(100dvh-2rem)] gap-0 overflow-y-auto p-5 sm:max-w-md sm:p-8">
        <div className="mb-6 flex items-center gap-3 pe-10">
          <span className="h-7 w-2 rounded-full bg-brand-accent"></span>
          <DialogTitle className="text-xl font-bold">
            ویرایش اطلاعات دسته بندی
          </DialogTitle>
        </div>

        <form action={formAction} className="space-y-5">
          <div className="flex flex-col gap-2">
            <Label className="text-muted-foreground">
              نام دسته‌بندی
            </Label>
            <Input
              type="text"
              name="name"
              id="name"
              defaultValue={category?.name}
              placeholder="مثلاً: لوازم دیجیتال"
              className="min-h-11"
            />
            <InputError error={state?.errors?.name} />
          </div>
          <div className="flex flex-col gap-2">
            <Label className="text-muted-foreground">
              دسته والد <span className="text-xs text-muted-foreground">(اختیاری)</span>
            </Label>
            <Select
              name="parentId"
              defaultValue={category?.parentId || undefined}
            >
              <SelectTrigger id="parentId" className="min-h-11">
                <SelectValue placeholder="بدون دسته والد (دسته اصلی)" />
              </SelectTrigger>
              <SelectContent>
              {flattenCategoryOptions(
                allCategories,
                categoryId ?? undefined,
              ).map(({ category: item, level }) => (
                <SelectItem key={item._id} value={item._id}>
                  {"— ".repeat(level)}
                  {item.name}
                </SelectItem>
              ))}
              </SelectContent>
            </Select>
          </div>
          <input type="hidden" name="id" value={categoryId} />

          <DialogFooter className="mt-6 flex-row">
            <Button
              type="submit"
              disabled={isPending}
              className="min-h-11 flex-1 gap-2 font-bold"
            >
              {isPending ? (
                <>
                  <Loader2 size={16} className="animate-spin" />
                  در حال لغو...
                </>
              ) : (
                "ویرایش دسته بندی"
              )}
            </Button>
            <Button
              onClick={closeModal}
              type="button"
              disabled={isPending}
              variant="outline"
              className="min-h-11 flex-1 font-bold"
            >
              انصراف
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}

export default EditCategoryModal;
