import type * as React from "react";
import { cn } from "@/lib/utils";

export function Select({ className, ...props }: React.ComponentProps<"select">) {
  return (
    <select
      className={cn(
        "h-11 w-full rounded-control border border-border bg-surface px-3 text-base text-foreground disabled:opacity-50",
        className,
      )}
      {...props}
    />
  );
}
