import { cva } from "class-variance-authority";
import { cn } from "@/lib/utils";

const buttonVariants = cva(
  "inline-flex cursor-pointer items-center justify-center gap-2 whitespace-nowrap rounded-[2px] border-2 border-steel-ink text-sm font-semibold tracking-[0.02em] transition-transform duration-100 active:translate-x-[1px] active:translate-y-[1px] disabled:pointer-events-none disabled:opacity-50",
  {
    variants: {
      variant: {
        default:
          "bg-container-red text-frost-paper plate-shadow-sm hover:bg-[#9c2f23]",
        accent:
          "bg-reefer-blue text-frost-paper plate-shadow-sm hover:bg-[#245984]",
        steel:
          "bg-steel-ink text-frost-paper plate-shadow-sm hover:bg-[#202a2f]",
        outline:
          "bg-manifest-paper text-steel-ink plate-shadow-sm hover:bg-rime",
        ghost:
          "border-transparent text-steel-ink hover:border-steel-ink/40 hover:bg-rime/70",
        subtle:
          "bg-rime text-steel-ink plate-shadow-sm hover:bg-rime-deep",
        destructive:
          "bg-destructive text-frost-paper plate-shadow-sm hover:bg-[#821b15]",
        yellow:
          "bg-hivis-yellow text-steel-ink plate-shadow-sm hover:bg-[#d8a200]",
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
