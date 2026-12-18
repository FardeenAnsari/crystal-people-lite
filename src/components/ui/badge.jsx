import { cva } from "class-variance-authority";
import { cn } from "@/lib/utils";

const badgeVariants = cva(
  "inline-flex items-center gap-1 rounded-[2px] border px-1.5 py-0.5 font-stencil text-[10px] tracking-[0.08em] uppercase whitespace-nowrap",
  {
    variants: {
      variant: {
        default: "border-steel-ink/70 bg-rime text-steel-ink",
        accent: "border-reefer-blue bg-accent-soft text-reefer-blue",
        positive: "border-positive bg-positive-soft text-positive",
        warning: "border-[#9a6300] bg-warning-soft text-warning",
        destructive: "border-destructive bg-destructive-soft text-destructive",
        outline: "border-steel-ink/60 bg-manifest-paper text-steel-ink",
        yellow: "border-steel-ink bg-hivis-yellow text-steel-ink",
        dark: "border-steel-ink bg-steel-ink text-frost-paper",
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
