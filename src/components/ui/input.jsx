import { cn } from "@/lib/utils";

export function Input({ className, type = "text", ...props }) {
  return (
    <input
      type={type}
      className={cn(
        "flex h-11 w-full rounded-[2px] border-2 border-steel-ink bg-frost-paper px-3 py-2 text-[15px] text-steel-ink placeholder:text-muted-foreground transition-colors duration-150 focus-visible:border-reefer-blue focus-visible:bg-white disabled:cursor-not-allowed disabled:opacity-50",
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
        "flex min-h-[120px] w-full rounded-[2px] border-2 border-steel-ink manifest-sheet px-3.5 py-2.5 text-[15px] leading-relaxed text-steel-ink placeholder:text-muted-foreground transition-colors duration-150 focus-visible:border-reefer-blue focus-visible:bg-white disabled:cursor-not-allowed disabled:opacity-50",
        className
      )}
      {...props}
    />
  );
}

export function Label({ className, ...props }) {
  return (
    <label
      className={cn(
        "font-display text-sm font-bold tracking-[0.06em] uppercase text-steel-ink",
        className
      )}
      {...props}
    />
  );
}
