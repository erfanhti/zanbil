import { Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";

interface DeleteButtonProps {
  onClick: () => void;
  iconSize?: number;
}

function DeleteButton({ onClick, iconSize = 22 }: DeleteButtonProps) {
  return (
    <Button
      type="button"
      onClick={onClick}
      variant="ghost"
      size="icon-sm"
      className="text-destructive hover:bg-destructive/10 hover:text-destructive"
      title="حذف"
      aria-label="حذف"
    >
      <Trash2 size={iconSize} />
    </Button>
  );
}

export default DeleteButton;
