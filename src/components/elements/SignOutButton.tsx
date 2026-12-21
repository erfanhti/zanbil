"use client";

import { LogOut } from "lucide-react";
import { signOut } from "next-auth/react";
import { Button } from "@/components/ui/button";

function SignOutButton() {
  return (
    <Button
      type="button"
      onClick={() => signOut({ callbackUrl: "/" })}
      variant="destructive"
      className="min-h-11 gap-2 rounded-lg border-destructive/30 bg-destructive/10 px-3 text-sm text-destructive shadow-none transition-colors hover:border-destructive hover:bg-destructive hover:text-destructive-foreground"
    >
      خروج
      <LogOut aria-hidden="true" strokeWidth={1.5} className="size-5 scale-x-[-1]" />
    </Button>
  );
}

export default SignOutButton;
