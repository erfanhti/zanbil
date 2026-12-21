"use client";

import { useState } from "react";
import { MapPin, Plus } from "lucide-react";
import AddressCard from "./AddressCard";
import AddressFormModal from "./AddressFormModal";
import type { IAddress } from "@/models/User";
import Pagination from "@/components/modules/Pagination";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";

interface AddressSectionProps {
  addresses: IAddress[];
  currentPage: number;
  totalPages: number;
}

interface AddressModalState {
  open: boolean;
  mode: "add" | "edit";
  address: IAddress | null;
}

export default function AddressSection({
  addresses,
  currentPage = 1,
  totalPages = 1,
}: AddressSectionProps) {
  const [modalState, setModalState] = useState<AddressModalState>({
    open: false,
    mode: "add",
    address: null,
  });

  return (
    <Card className="gap-0 border-border p-4 shadow-sm sm:p-6 lg:col-span-2">
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <h2 className="flex items-center gap-2 text-xl font-bold text-foreground">
          <MapPin className="size-6 text-primary" />
          آدرس‌های من
        </h2>
        <Button
          type="button"
          onClick={() =>
            setModalState({ open: true, mode: "add", address: null })
          }
          className="min-h-11 gap-2 px-4 text-sm font-medium"
        >
          <Plus className="w-4 h-4" />
          افزودن آدرس
        </Button>
      </div>

      {addresses?.length === 0 ? (
        <p className="py-8 text-center text-sm text-muted-foreground">
          هنوز هیچ آدرسی ثبت نکرده‌اید.
        </p>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {addresses.map((address) => (
            <AddressCard
              key={address._id}
              address={address}
              onEdit={() =>
                setModalState({ open: true, mode: "edit", address })
              }
            />
          ))}
        </div>
      )}

      {modalState.open && (
        <AddressFormModal
          mode={modalState.mode}
          address={modalState.address}
          onClose={() => setModalState((s) => ({ ...s, open: false }))}
        />
      )}
      {totalPages > 1 && (
        <Pagination currentPage={currentPage} totalPages={totalPages} />
      )}
    </Card>
  );
}
