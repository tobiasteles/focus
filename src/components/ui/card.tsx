import type * as React from "react";
import { cn } from "@/lib/utils";

export function Card({ className, ...props }: React.ComponentProps<"section">) {
  return (
    <section
      className={cn("rounded-surface border border-border bg-surface p-6", className)}
      {...props}
    />
  );
}
