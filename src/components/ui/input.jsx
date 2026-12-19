"use client";

import { Input as BaseInput } from "@base-ui/react/input";
import { cn } from "@/lib/utils";

export function Input({ className, type = "text", ...props }) {
  return (
    <BaseInput
      type={type}
      className={cn(
        "t-field flex h-11 w-full rounded-[9px] border border-input bg-tile px-3.5 py-2 text-[15px] text-ink placeholder:text-muted-text/80 focus-visible:border-reefer-blue disabled:cursor-not-allowed disabled:opacity-50",
        className
      )}
      {...props}
    />
  );
}

export function Textarea({ className, ...props }) {
  return (
    <textarea
      className={cn(
        "t-field flex min-h-[120px] w-full rounded-[10px] border border-input bg-tile px-3.5 py-2.5 text-[15px] leading-relaxed text-ink placeholder:text-muted-text/80 focus-visible:border-reefer-blue disabled:cursor-not-allowed disabled:opacity-50",
        className
      )}
      {...props}
    />
  );
}

export function Label({ className, ...props }) {
  return (
    <label className={cn("text-sm font-medium text-ink", className)} {...props} />
  );
}
