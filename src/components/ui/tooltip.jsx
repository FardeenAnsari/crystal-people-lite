"use client";

import { Tooltip as BaseTooltip } from "@base-ui/react/tooltip";
import { cn } from "@/lib/utils";

export function Tooltip({ content, children, side = "top", className }) {
  return (
    <BaseTooltip.Provider delay={80}>
      <BaseTooltip.Root>
        <BaseTooltip.Trigger className={cn("inline-flex cursor-help", className)}>
          {children}
        </BaseTooltip.Trigger>
        <BaseTooltip.Portal>
          <BaseTooltip.Positioner side={side} sideOffset={6} className="z-50">
            <BaseTooltip.Popup className="t-tooltip-popup px-2.5 py-1.5 text-xs font-medium">
              {content}
            </BaseTooltip.Popup>
          </BaseTooltip.Positioner>
        </BaseTooltip.Portal>
      </BaseTooltip.Root>
    </BaseTooltip.Provider>
  );
}
