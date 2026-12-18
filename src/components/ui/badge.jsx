import { cva } from "class-variance-authority";
import { cn } from "@/lib/utils";

const badgeVariants = cva(
  "inline-flex items-center gap-1 rounded-[6px] border px-2 py-0.5 text-[11px] font-medium whitespace-nowrap",
  {
    variants: {
      variant: {
        default: "border-line bg-muted text-muted-strong",
        accent: "border-[#c8dbe8] bg-tint-sky text-[#1f5075]",
        positive: "border-[#c5dcc9] bg-tint-sage text-status-good-text",
        warning: "border-[#e0d0b4] bg-tint-sand text-status-pending-text",
        destructive: "border-[#e3c3ba] bg-tint-clay text-status-attention-text",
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
