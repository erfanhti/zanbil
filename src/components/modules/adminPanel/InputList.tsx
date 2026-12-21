"use client";

import React, { useState } from "react";
import { e2p } from "@/utils/replaceNumbers";
import { Upload, Trash2, Image as ImageIcon, X } from "lucide-react";
import { v4 as uuidv4 } from "uuid";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";

interface ImageLink {
  id: string;
  url: string;
}

interface InputListProps {
  imageLinks: ImageLink[];
  setImageLinks: React.Dispatch<React.SetStateAction<ImageLink[]>>;
}

type UploadingState = Record<string, boolean>;

function InputList({ imageLinks, setImageLinks }: InputListProps) {
  const [uploading, setUploading] = useState<UploadingState>({});

  const deleteHandler = (id: string): void => {
    if (imageLinks.length === 1) return;
    setImageLinks((prev) => prev.filter((i) => i.id != id));
  };

  const uploadHandler = async (
    id: string,
    file: File | undefined,
  ): Promise<void> => {
    if (!file) return;

    setUploading((prev) => ({ ...prev, [id]: true }));

    const formData = new FormData();
    formData.append("file", file);
    formData.append(
      "upload_preset",
      process.env.NEXT_PUBLIC_CLOUDINARY_UPLOAD_PRESET ?? "",
    );

    try {
      const res = await fetch(
        `https://api.cloudinary.com/v1_1/${process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME}/image/upload`,
        { method: "POST", body: formData },
      );
      const data = await res.json();

      if (data.secure_url) {
        setImageLinks((prev) =>
          prev.map((item) =>
            item.id === id ? { ...item, url: data.secure_url } : item,
          ),
        );
      }
    } catch (err) {
      console.error("خطا در آپلود:", err);
    } finally {
      setUploading((prev) => ({ ...prev, [id]: false }));
    }
  };

  return (
    <div className="flex flex-col gap-4">
      <div className="flex items-center gap-2 font-semibold text-foreground">
        <ImageIcon className="size-5 text-primary" />
        <h3>تصاویر محصول</h3>
        <Badge variant="muted" className="text-[10px] font-normal">
          حداکثر ۶ تصویر
        </Badge>
      </div>

      <div className="grid grid-cols-1 gap-3">
        {imageLinks.map((item, index) => (
          <div key={item.id} className="flex min-w-0 items-center gap-2">
            <span className="w-5 text-xs text-muted-foreground">{e2p(index + 1)}</span>

            {item.url ? (
              <div className="flex min-w-0 flex-1 items-center gap-2 overflow-hidden rounded-lg border border-border bg-background p-2">
                <img
                  src={item.url}
                  alt=""
                  className="w-12 h-10 object-cover rounded-lg border"
                />
                <span className="min-w-0 flex-1 truncate text-xs text-muted-foreground">
                  {item.url.split("/").pop()}
                </span>
                <Button
                  type="button"
                  variant="ghost"
                  size="icon-xs"
                  aria-label="حذف تصویر انتخاب‌شده"
                  onClick={() =>
                    setImageLinks((prev) =>
                      prev.map((i) =>
                        i.id === item.id ? { ...i, url: "" } : i,
                      ),
                    )
                  }
                >
                  <X />
                </Button>
              </div>
            ) : (
              <label
                className={`flex min-h-11 flex-1 items-center justify-center gap-2 rounded-lg border border-dashed p-3 transition-colors
                  ${
                    uploading[item.id]
                      ? "border-primary/40 bg-primary/5"
                      : "cursor-pointer border-border bg-muted/30 hover:border-primary/50 hover:bg-primary/5"
                  }`}
              >
                {uploading[item.id] ? (
                  <span className="flex items-center gap-2 text-xs text-primary">
                    <span className="size-4 animate-spin rounded-full border-2 border-primary/40 border-t-transparent" />
                    در حال آپلود...
                  </span>
                ) : (
                  <span className="flex items-center gap-2 text-xs text-muted-foreground">
                    <Upload className="size-4" />
                    انتخاب تصویر
                  </span>
                )}
                <input
                  type="file"
                  accept="image/*"
                  className="hidden"
                  disabled={uploading[item.id]}
                  onChange={(e) => uploadHandler(item.id, e.target.files?.[0])}
                />
              </label>
            )}

            <input type="hidden" name="url" value={item.url || ""} />

            {!item.url && (
              <Button
                type="button"
                disabled={imageLinks?.length === 1}
                variant="ghost"
                size="icon-sm"
                className="text-destructive hover:bg-destructive/10 hover:text-destructive"
                aria-label={`حذف فیلد تصویر ${e2p(index + 1)}`}
                onClick={() => deleteHandler(item.id)}
              >
                <Trash2 />
              </Button>
            )}
          </div>
        ))}
      </div>

      <Button
        type="button"
        variant="outline"
        onClick={() =>
          setImageLinks((prev) => [...prev, { id: uuidv4(), url: "" }])
        }
        disabled={imageLinks.length >= 6}
        className="min-h-11 w-full border-2 border-dashed border-primary/40 bg-primary/5 text-sm font-semibold text-primary hover:border-primary hover:bg-primary/10 hover:text-primary dark:border-primary/70 dark:bg-primary/15 dark:text-sky-200 dark:hover:border-primary dark:hover:bg-primary/25 dark:hover:text-white"
      >
        <Upload className="size-4" />
        افزودن فیلد تصویر جدید
      </Button>
    </div>
  );
}

export default InputList;
