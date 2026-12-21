"use client";

import { useActionState, useEffect } from "react";

import InputError from "@/components/elements/InputError";
import type { ICategory } from "@/models/Category";

import {
  addCategory,
  type CategoryActionState,
} from "@/actions/categoryActions";

import { flattenCategoryOptions } from "@/utils/categoryTree";
import { useActionToast } from "@/hooks/useActionToast";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

interface CategoryFormProps {
  allCategories: ICategory[];
  onSuccess: () => void;
}

const initialState: CategoryActionState = {
  success: false,
  message: "",
  errors: {},
  existCategory: false,
  actionId: null,
};

export default function CategoryForm({
  allCategories,
  onSuccess,
}: CategoryFormProps) {
  const [state, formAction, isPending] = useActionState(
    addCategory,
    initialState,
  );

  useActionToast(state);

  useEffect(() => {
    if (!state.success || !state.actionId) {
      return;
    }

    onSuccess();
  }, [state.success, state.actionId, onSuccess]);

  return (
    <form action={formAction} className="flex flex-col gap-4">
      <div className="flex flex-col gap-2">
        <Label
          htmlFor="name"
          className="text-muted-foreground"
        >
          نام دسته‌بندی
        </Label>

        <Input
          id="name"
          name="name"
          type="text"
          placeholder="مثلاً: لوازم دیجیتال"
          className="min-h-11"
        />

        <InputError error={state.errors?.name} />
      </div>

      <div className="flex flex-col gap-2">
        <Label
          htmlFor="parentId"
          className="text-muted-foreground"
        >
          دسته والد <span className="text-xs text-muted-foreground">(اختیاری)</span>
        </Label>

        <Select
          name="parentId"
          defaultValue={undefined}
        >
          <SelectTrigger id="parentId" className="min-h-11">
            <SelectValue placeholder="بدون دسته والد (دسته اصلی)" />
          </SelectTrigger>
          <SelectContent>
            {flattenCategoryOptions(allCategories).map(({ category, level }) => (
              <SelectItem key={category._id} value={category._id}>
                {"— ".repeat(level)}
                {category.name}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      <Button
        type="submit"
        disabled={isPending}
        className="mt-2 min-h-11 w-full font-bold"
      >
        {isPending ? "در حال ارسال اطلاعات" : "ثبت دسته‌بندی"}
      </Button>

      {state.existCategory && (
        <p className="rounded-lg border border-destructive/30 bg-destructive/10 p-2 text-center text-destructive">
          {state.message}
        </p>
      )}
    </form>
  );
}
