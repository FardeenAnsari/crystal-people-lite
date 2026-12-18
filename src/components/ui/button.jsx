import { cva } from "class-variance-authority";
import { cn } from "@/lib/utils";

const buttonVariants = cva(
  "inline-flex cursor-pointer items-center justify-center gap-2 whitespace-nowrap rounded-[9px] text-sm font-semibold transition-colors duration-150 disabled:pointer-events-none disabled:opacity-50",
  {
    variants: {
      variant: {
        default: "bg-signal-orange-cta text-white hover:bg-signal-orange-hover",
        accent: "bg-reefer-blue text-white hover:bg-reefer-blue-dark",
        ink: "bg-ink text-white hover:bg-[#1f3140]",
        outline: "border border-line bg-tile text-ink hover:bg-frost",
        ghost: "text-ink hover:bg-frost",
        subtle: "bg-tint-sky text-[#1f5075] hover:bg-[#d5e5f0]",
        destructive: "bg-status-attention text-white hover:bg-[#a13322]",
      },
      size: {
        default: "h-10 px-4 py-2",
        sm: "h-8 px-3 text-xs",
        lg: "h-11 px-5 text-sm",
        icon: "h-9 w-9",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  }
);

export function Button({ className, variant, size, type = "button", ...props }) {
  return (
    <button
      type={type}
      className={cn(buttonVariants({ variant, size }), className)}
      {...props}
    />
  );
}

export { buttonVariants };
