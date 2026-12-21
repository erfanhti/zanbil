"use client";

import { useRouter, useSearchParams, usePathname } from "next/navigation";
import { useActionState, useEffect } from "react";
import { X } from "lucide-react";
import { editUser, type UserActionState } from "@/actions/userActions";
import type { IUser } from "@/models/User";
import { useActionToast } from "@/hooks/useActionToast";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import InputError from "@/components/elements/InputError";

type EditUserModalProps = Pick<IUser, "name" | "email" | "role"> & {
  userId: string;
};

const initialState: UserActionState = {
  success: false,
  message: "",
  actionId: null,
};

const EditUserModal = ({ userId, name, email, role }: EditUserModalProps) => {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  const [state, formAction, isPending] = useActionState<
    UserActionState,
    FormData
  >(editUser, initialState);

  useActionToast(state, 1500);

  useEffect(() => {
    if (state.success === true && state.message) closeModal();
  }, [state]);

  const closeModal = () => {
    const params = new URLSearchParams(searchParams);
    params.delete("editUserId");
    router.replace(`${pathname}?${params.toString()}`, { scroll: false });
  };

  if (!userId) return null;

  return (
    <Dialog
      open
      onOpenChange={(open) => {
        if (!open && !isPending) closeModal();
      }}
    >
      <DialogContent
        showCloseButton={false}
        className="max-h-[90dvh] gap-5 overflow-y-auto sm:p-6"
      >
        <Button
          type="button"
          variant="ghost"
          size="icon-sm"
          disabled={isPending}
          onClick={closeModal}
          aria-label="بستن پنجرهٔ ویرایش کاربر"
          className="absolute inset-e-4 top-4"
        >
          <X />
        </Button>
        <DialogHeader className="pe-8">
          <DialogTitle>ویرایش اطلاعات کاربر</DialogTitle>
          <DialogDescription>
            اطلاعات حساب و نقش کاربر را ویرایش کنید.
          </DialogDescription>
        </DialogHeader>

        <form action={formAction} className="space-y-5">
          <input type="hidden" name="id" value={userId} />

          <div className="space-y-2">
            <label htmlFor="edit-user-name" className="text-sm font-medium text-foreground">
              نام و نام خانوادگی
            </label>
            <Input
              name="name"
              id="edit-user-name"
              type="text"
              defaultValue={name}
              placeholder="نام کاربر را وارد کنید"
              aria-invalid={Boolean(state.errors?.name)}
            />
            <InputError error={state.errors?.name} />
          </div>

          <div className="space-y-2">
            <label htmlFor="edit-user-email" className="text-sm font-medium text-foreground">
              ایمیل (غیرقابل تغییر)
            </label>
            <Input
              name="email"
              id="edit-user-email"
              type="email"
              disabled
              value={email}
              readOnly
              dir="ltr"
              className="text-left"
            />
          </div>

          <div className="space-y-2">
            <label htmlFor="edit-user-role" className="text-sm font-medium text-foreground">
              نقش کاربری
            </label>
            <Select name="role" defaultValue={role}>
              <SelectTrigger id="edit-user-role" className="h-11">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="USER">کاربر عادی</SelectItem>
                <SelectItem value="ADMIN">مدیر سیستم (ادمین)</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <DialogFooter className="flex-row gap-2 pt-1">
            <Button type="submit" disabled={isPending} className="flex-1">
              {isPending ? "در حال ثبت…" : "ثبت تغییرات"}
            </Button>
            <Button
              type="button"
              variant="outline"
              disabled={isPending}
              onClick={closeModal}
              className="flex-1"
            >
              انصراف
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
};

export default EditUserModal;
