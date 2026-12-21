"use client";

import toast from "react-hot-toast";
import { useRouter, useSearchParams, usePathname } from "next/navigation";
import { useTransition } from "react";
import { actionConfig, type ActionType } from "@/configs/confirmActions";
import { Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogTitle,
} from "@/components/ui/dialog";

interface ConfirmModalProps {
  actionType: ActionType;
}

const ConfirmModal = ({ actionType }: ConfirmModalProps) => {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const [isPending, startTransition] = useTransition();

  const deleteId = searchParams.get("deleteId");

  // اگر آیدی در URL نبود، مودال رندر نشود
  if (!deleteId) return null;

  const config = actionConfig[actionType];

  const closeModal = () => {
    const params = new URLSearchParams(searchParams);
    params.delete("deleteId");
    router.replace(`${pathname}?${params.toString()}`, { scroll: false });
  };

  const handleConfirm = () => {
    startTransition(async () => {
      const result = await config.deleteAction(deleteId);

      if (result.success === true && result.message) {
        toast.success(result.message, {
          duration: 2000,
        });

        closeModal();
      } else if (result.success === false && result.message) {
        toast.error(result.message, {
          duration: 3000,
        });
      }
    });
  };

  return (
    <Dialog open onOpenChange={(open) => !open && closeModal()}>
      <DialogContent className="gap-0 p-5 sm:max-w-md sm:p-6">
        <DialogTitle className="mb-2 text-xl font-bold">
          {config.title}
        </DialogTitle>
        <DialogDescription className="mb-6">
          {config.message}
        </DialogDescription>

        <DialogFooter className="flex-row">
          <Button
            onClick={handleConfirm}
            disabled={isPending}
            type="button"
            variant="destructive"
            className="min-h-11 flex-1 gap-2 font-bold"
          >
            {isPending ? (
              <Loader2 className="size-4 animate-spin" />
            ) : (
              "بله، حذف کن"
            )}
          </Button>
          <Button
            onClick={closeModal}
            type="button"
            variant="outline"
            className="min-h-11 flex-1 font-bold"
          >
            انصراف
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};

export default ConfirmModal;
