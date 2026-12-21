"use client";

import { useTransition } from "react";
import { MapPin, Star, Pencil } from "lucide-react";
import toast from "react-hot-toast";
import { setDefaultAddress } from "@/actions/profileActions";
import { e2p } from "@/utils/replaceNumbers";
import DeleteButton from "@/components/elements/DeleteButton";
import { usePathname, useRouter } from "next/navigation";
import ConfirmModal from "@/components/modules/modals/ConfirmModal";
import type { IAddress } from "@/models/User";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";

interface AddressCardProps {
  address: IAddress;
  onEdit: () => void;
}

export default function AddressCard({ address, onEdit }: AddressCardProps) {
  const [isPending, startTransition] = useTransition();
  const router = useRouter();
  const pathname = usePathname();

  function deleteAddressHandler(id: string) {
    const params = new URLSearchParams(window.location.search);
    params.set("deleteId", id);
    router.replace(`${pathname}?${params.toString()}`, {
      scroll: false,
    });
  }

  function handleSetDefault() {
    startTransition(async () => {
      const res = await setDefaultAddress(address._id);
      res.success ? toast.success(res.message) : toast.error(res.message);
    });
  }

  return (
    <div
      className={`flex flex-col gap-3 rounded-lg border p-4 transition-colors ${
        address.isDefault
          ? "border-primary/40 bg-primary/5"
          : "border-border bg-card"
      }`}
    >
      <div className="flex items-start justify-between">
        <div className="flex items-center gap-2">
          <MapPin className="size-4 text-primary" />
          <span className="font-semibold text-foreground">
            {address.title}
          </span>
        </div>
        {!address.isDefault && (
          <Button
            type="button"
            onClick={handleSetDefault}
            disabled={isPending}
            variant="ghost"
            className="mr-auto h-8 min-h-8 gap-1 px-2 text-xs text-muted-foreground hover:text-warning"
          >
            <Star className="w-3.5 h-3.5" />
            {isPending ? "در حال تنظیم..." : "تنظیم به‌عنوان پیش‌فرض"}
          </Button>
        )}
        {address.isDefault && (
          <Badge variant="info" className="h-8 gap-1 px-2">
            <Star className="w-3 h-3 fill-white" />
            پیش‌فرض
          </Badge>
        )}
      </div>

      <p className="text-sm leading-6 text-muted-foreground">
        {address.province}، {address.city} - {e2p(address.fullAddress)}
      </p>
      <div className="flex flex-wrap gap-x-4 gap-y-1 text-xs text-muted-foreground">
        <span>کد پستی: {e2p(address.postalCode)}</span>
        <span>تلفن: {e2p(address.phoneNumber)}</span>
      </div>

      <div className="flex items-center gap-2 border-t border-border pt-2">
        <Button
          type="button"
          onClick={onEdit}
          disabled={isPending}
          variant="ghost"
          className="min-h-11 gap-1 px-3 text-sm text-primary"
        >
          <Pencil size={20} />
          ویرایش
        </Button>
        <DeleteButton
          onClick={() => deleteAddressHandler(address._id)}
          iconSize={20}
        />
      </div>
      {address && <ConfirmModal actionType="address" />}
    </div>
  );
}
