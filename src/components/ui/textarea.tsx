import type * as React from "react";
import { cn } from "@/lib/utils";

export function Textarea({ className, ...props }: React.ComponentProps<"textarea">) {
  return (
    <textarea
      className={cn(
        "min-h-24 w-full rounded-control border border-border bg-surface px-3 py-2 text-base text-foreground placeholder:text-muted-foreground/70",
        className,
      )}
      {...props}
    />
  );
}
