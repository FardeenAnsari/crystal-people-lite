import { cn } from "@/lib/utils";

export function Skeleton({ className, ...props }) {
  return (
    <div
      className={cn("rounded-[2px] border border-steel-ink/20 ribbed-light opacity-75", className)}
      aria-hidden="true"
      {...props}
    />
  );
}
