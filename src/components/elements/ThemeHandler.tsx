"use client";

import { ThemeContext } from "@/context/ThemeContext";
import { CircleQuestionMark, Moon, Sun } from "lucide-react";
import  { use, useEffect, useState } from "react";
import { Button } from "@/components/ui/button";

function ThemeHandler() {
  const [mount, setMount] = useState(false);
  const context = use(ThemeContext);

  if (!context) {
    throw new Error("ThemeContext is missing.");
  }

  const { theme, toggleTheme } = context;

  useEffect(() => {
    setMount(true);
  }, []);

  if (!mount) {
    return (
      <Button
        type="button"
        variant="outline"
        size="icon"
        disabled
        aria-label="در حال بارگذاری تنظیم تم"
        className="size-11 rounded-lg border-border text-foreground shadow-sm hover:bg-muted hover:text-foreground"
      >
        <CircleQuestionMark aria-hidden="true" className="size-5" strokeWidth={1.5} />
      </Button>
    );
  }
  return (
    <Button
      type="button"
      variant="outline"
      size="icon"
      aria-label={theme === "dark" ? "تغییر به حالت روشن" : "تغییر به حالت تاریک"}
      onClick={toggleTheme}
      className="size-11 rounded-lg border-border text-foreground shadow-sm hover:bg-muted hover:text-foreground"
    >
      {theme === "dark" ? (
        <Sun aria-hidden="true" className="size-5" strokeWidth={1.5} />
      ) : (
        <Moon aria-hidden="true" className="size-5" strokeWidth={1.5} />
      )}
    </Button>
  );
}

export default ThemeHandler;
