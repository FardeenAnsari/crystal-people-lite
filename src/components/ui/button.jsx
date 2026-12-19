"use client";

import { Button as BaseButton } from "@base-ui/react/button";
import { cva } from "class-variance-authority";
import { cn } from "@/lib/utils";

const buttonVariants = cva(
  "t-press inline-flex cursor-pointer items-center justify-center gap-2 whitespace-nowrap rounded-[9px] text-sm font-semibold disabled:pointer-events-none disabled:opacity-50",
  {
    variants: {
      variant: {
        default: "border border-cta-edge bg-cta text-on-cta hover:bg-cta-hover",
        accent: "bg-reefer-blue text-white hover:bg-reefer-blue-dark",
        ink: "bg-ink text-white hover:bg-neutral-800",
        outline: "border border-line bg-tile text-ink hover:bg-frost hover:border-line-strong",
        ghost: "text-ink hover:bg-frost",
        subtle: "bg-tint-sky text-brand-700 hover:bg-brand-100",
        destructive: "bg-attention-600 text-white hover:bg-attention-700",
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
    <BaseButton
      type={type}
      className={cn(buttonVariants({ variant, size }), className)}
      {...props}
    />
  );
}

export { buttonVariants };
