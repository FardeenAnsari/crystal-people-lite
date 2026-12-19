import { cva } from "class-variance-authority";
import { cn } from "@/lib/utils";

const badgeVariants = cva(
  "inline-flex items-center gap-1 rounded-[6px] border px-2 py-0.5 text-[11px] font-medium whitespace-nowrap",
  {
    variants: {
      variant: {
        default: "border-line bg-muted text-muted-strong",
        accent: "border-brand-200 bg-tint-sky text-brand-700",
        positive: "border-good-200 bg-tint-sage text-status-good-text",
        warning: "border-pending-200 bg-tint-sand text-status-pending-text",
        destructive: "border-attention-200 bg-tint-clay text-status-attention-text",
        orange: "border-accent-200 bg-accent-50 text-accent-700",
        outline: "border-line bg-tile text-muted-strong",
      },
    },
    defaultVariants: {
      variant: "default",
    },
  }
);

export function Badge({ className, variant, ...props }) {
  return <span className={cn(badgeVariants({ variant }), className)} {...props} />;
}
