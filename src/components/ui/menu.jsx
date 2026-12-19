"use client";

import { Menu as BaseMenu } from "@base-ui/react/menu";
import { cn } from "@/lib/utils";

export function Menu({ children, ...props }) {
  return <BaseMenu.Root {...props}>{children}</BaseMenu.Root>;
}

export function MenuTrigger({ className, ...props }) {
  return <BaseMenu.Trigger className={cn("t-press cursor-pointer", className)} {...props} />;
}

export function MenuContent({
  className,
  align = "end",
  sideOffset = 6,
  children,
  ...props
}) {
  return (
    <BaseMenu.Portal>
      <BaseMenu.Positioner align={align} sideOffset={sideOffset} className="z-50">
        <BaseMenu.Popup
          className={cn("t-menu-popup min-w-[188px] p-1 outline-none", className)}
          {...props}
        >
          {children}
        </BaseMenu.Popup>
      </BaseMenu.Positioner>
    </BaseMenu.Portal>
  );
}

export function MenuItem({ className, ...props }) {
  return (
    <BaseMenu.Item
      className={cn(
        "t-field flex w-full cursor-pointer items-center gap-2 rounded-[7px] px-3 py-2 text-left text-xs font-medium text-ink outline-none select-none data-[highlighted]:bg-frost data-[disabled]:pointer-events-none data-[disabled]:opacity-50",
        className
      )}
      {...props}
    />
  );
}

export function MenuSeparator({ className, ...props }) {
  return <BaseMenu.Separator className={cn("my-1 h-px bg-line", className)} {...props} />;
}
