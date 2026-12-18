import { createAvatar } from "@dicebear/core";
import { micah } from "@dicebear/collection";
import { getContainerId, getContainerPaint } from "@/lib/container-id";
import { cn, getInitials } from "@/lib/utils";

const SIZES = {
  xs: { box: "h-7 w-7", frame: "p-0.5", img: 24, text: "text-[9px]", id: false },
  sm: { box: "h-9 w-9", frame: "p-0.5", img: 32, text: "text-[11px]", id: false },
  md: { box: "h-12 w-12", frame: "p-1", img: 44, text: "text-sm", id: true, idClass: "text-[9px] px-1 py-0.5" },
  lg: { box: "h-16 w-16", frame: "p-1", img: 60, text: "text-base", id: true, idClass: "text-[10px] px-1.5 py-0.5" },
  xl: { box: "h-24 w-24", frame: "p-1.5", img: 88, text: "text-xl", id: true, idClass: "text-[11px] px-2 py-0.5" },
};

export function getAvatarDataUri(seed, bgHex) {
  try {
    return createAvatar(micah, {
      seed: String(seed || "crystal-unit"),
      backgroundColor: [bgHex || "2C6B9E"],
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
  lanyard = false,
  className,
}) {
  const cfg = SIZES[size] ?? SIZES.md;
  const paint = getContainerPaint(userId ?? name);
  const unitId = getContainerId(userId ?? name);
  const dataUri = getAvatarDataUri(userId ?? name, paint.bgHex);
  const initials = getInitials(name);

  return (
    <div className={cn("inline-flex shrink-0 flex-col items-center", className)}>
      {lanyard ? (
        <span
          className="mb-0.5 h-2.5 w-6 rounded-t-[2px] border-2 border-b-0 border-steel-ink bg-hivis-yellow"
          aria-hidden="true"
        />
      ) : null}

      <div
        className={cn(
          "relative rounded-[2px] border-2 border-steel-ink bg-frost-paper",
          cfg.frame,
          lanyard || showId ? "plate-shadow-sm" : ""
        )}
      >
        <div
          className={cn(
            "flex items-center justify-center overflow-hidden border border-steel-ink/70",
            cfg.box
          )}
          style={{ backgroundColor: paint.fill }}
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
            <span
              className={cn("font-stencil font-bold tracking-wider", cfg.text)}
              style={{ color: paint.text }}
            >
              {initials}
            </span>
          )}
        </div>
      </div>

      {showId && cfg.id ? (
        <span
          className={cn(
            "-mt-[2px] border-2 border-steel-ink bg-steel-ink font-stencil tracking-[0.06em] text-frost-paper whitespace-nowrap",
            cfg.idClass
          )}
        >
          {unitId}
        </span>
      ) : null}
    </div>
  );
}
