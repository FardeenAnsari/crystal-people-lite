import { createAvatar } from "@dicebear/core";
import { lorelei } from "@dicebear/collection";
import { getContainerId, getContainerPaint } from "@/lib/container-id";
import { cn, getInitials } from "@/lib/utils";

const SIZES = {
  xs: { box: "h-7 w-7", rounded: "rounded-[7px]", img: 28, text: "text-[10px]" },
  sm: { box: "h-9 w-9", rounded: "rounded-[8px]", img: 36, text: "text-xs" },
  md: { box: "h-11 w-11", rounded: "rounded-[10px]", img: 44, text: "text-sm" },
  lg: { box: "h-14 w-14", rounded: "rounded-[12px]", img: 56, text: "text-base" },
  xl: { box: "h-20 w-20", rounded: "rounded-[14px]", img: 80, text: "text-xl" },
};

export function getAvatarDataUri(seed, bgHex) {
  try {
    return createAvatar(lorelei, {
      seed: String(seed || "crystal-unit"),
      backgroundColor: [bgHex || "E3EEF5"],
      radius: 0,
      size: 96,
    }).toDataUri();
  } catch {
    return null;
  }
}

export function YardAvatar({
  userId,
  name,
  size = "md",
  showId = false,
  className,
}) {
  const cfg = SIZES[size] ?? SIZES.md;
  const paint = getContainerPaint(userId ?? name);
  const unitId = getContainerId(userId ?? name);
  const dataUri = getAvatarDataUri(userId ?? name, paint.bgHex);
  const initials = getInitials(name);

  return (
    <div className={cn("inline-flex shrink-0 flex-col items-center gap-1", className)}>
      <div
        className={cn(
          "t-avatar-lift flex shrink-0 items-center justify-center overflow-hidden border border-line",
          cfg.box,
          cfg.rounded
        )}
        style={{ backgroundColor: paint.tint }}
      >
        {dataUri ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={dataUri}
            alt={`${name ?? "Team member"} avatar`}
            width={cfg.img}
            height={cfg.img}
            className="h-full w-full object-cover"
            loading="lazy"
          />
        ) : (
          <span className={cn("font-display font-bold text-ink", cfg.text)}>
            {initials}
          </span>
        )}
      </div>

      {showId ? (
        <span className="font-stencil text-[10px] tracking-[0.06em] uppercase text-muted-text whitespace-nowrap">
          {unitId}
        </span>
      ) : null}
    </div>
  );
}
