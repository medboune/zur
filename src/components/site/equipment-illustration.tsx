import { cn } from "@/lib/utils";
import {
  ILLUSTRATION_LABELS,
  illustrationFacts,
  illustrationKind,
  type IllustrationKind,
} from "@/lib/listing";

/**
 * Shown in place of a photo when a listing has none. A generic line drawing
 * of the part type plus facts already on the listing — clearly labelled as an
 * illustration, never presented as a photo of a unit. As soon as the listing
 * gets a real image, the card and page show that image instead.
 */

function parseSpecs(raw: string): { label: string; value: string }[] {
  try {
    const v = JSON.parse(raw);
    return Array.isArray(v)
      ? v.filter((s) => s && typeof s.label === "string" && typeof s.value === "string")
      : [];
  } catch {
    return [];
  }
}

const S = { fill: "none", stroke: "currentColor", strokeWidth: 2, strokeLinecap: "round", strokeLinejoin: "round" } as const;

function Drawing({ kind }: { kind: IllustrationKind }) {
  switch (kind) {
    case "drive-tray":
      return (
        <g {...S}>
          <rect x="22" y="30" width="116" height="40" rx="4" />
          <rect x="22" y="30" width="26" height="40" rx="3" />
          <path d="M30 40v20M36 40v20M42 40v20" opacity=".6" />
          <path d="M56 38h74M56 62h74" opacity=".45" />
          <circle cx="62" cy="50" r="2" />
          <circle cx="124" cy="50" r="2" />
          <path d="M138 44h6v12h-6" />
        </g>
      );
    case "drive-adapter":
      return (
        <g {...S}>
          <rect x="18" y="24" width="124" height="52" rx="4" />
          <rect x="50" y="34" width="72" height="32" rx="3" />
          <path d="M58 42h56M58 58h56" opacity=".45" />
          <path d="M122 44h8v12h-8" />
          <circle cx="28" cy="34" r="2" />
          <circle cx="28" cy="66" r="2" />
          <circle cx="132" cy="34" r="2" />
          <circle cx="132" cy="66" r="2" />
        </g>
      );
    case "network-adapter":
      return (
        <g {...S}>
          <path d="M30 18v64" />
          <rect x="24" y="30" width="12" height="11" rx="1.5" />
          <rect x="24" y="47" width="12" height="11" rx="1.5" />
          <rect x="36" y="22" width="100" height="48" rx="3" />
          <rect x="74" y="34" width="22" height="22" rx="2" />
          <path d="M80 40h10v10H80z" opacity=".5" />
          <path d="M60 70v8h62v-8" />
          <path d="M66 74h2M72 74h2M78 74h2M84 74h2M90 74h2M96 74h2M102 74h2M108 74h2M114 74h2" opacity=".6" />
        </g>
      );
    case "optical-transceiver":
      return (
        <g {...S}>
          <path d="M40 36h86a4 4 0 0 1 4 4v20a4 4 0 0 1-4 4H40z" />
          <rect x="22" y="34" width="18" height="32" rx="3" />
          <circle cx="31" cy="44" r="3.5" />
          <circle cx="31" cy="56" r="3.5" />
          <path d="M40 34c-10-10-22-10-30-6" opacity=".7" />
          <path d="M120 44h6M120 50h6M120 56h6" opacity=".6" />
          <path d="M52 50h52" opacity=".35" />
        </g>
      );
    case "storage-controller":
      return (
        <g {...S}>
          <path d="M26 18v64" />
          <rect x="32" y="26" width="104" height="44" rx="3" />
          <rect x="44" y="18" width="14" height="8" rx="1" />
          <rect x="64" y="18" width="14" height="8" rx="1" />
          <rect x="84" y="18" width="14" height="8" rx="1" />
          <rect x="104" y="18" width="14" height="8" rx="1" />
          <rect x="54" y="36" width="34" height="24" rx="2" />
          <path d="M58 36v24M64 36v24M70 36v24M76 36v24M82 36v24" opacity=".45" />
          <path d="M56 70v8h66v-8" />
        </g>
      );
    case "dac-cable":
      return (
        <g {...S}>
          <rect x="14" y="40" width="32" height="18" rx="3" />
          <rect x="114" y="40" width="32" height="18" rx="3" />
          <path d="M46 49c20 0 18 26 34 26s14-26 34-26" />
          <path d="M20 46h8M20 52h8M132 46h8M132 52h8" opacity=".6" />
        </g>
      );
    case "sas-breakout":
      return (
        <g {...S}>
          <rect x="14" y="40" width="30" height="20" rx="3" />
          <path d="M20 47h18M20 53h18" opacity=".6" />
          <path d="M44 50h24" />
          <path d="M68 50c12 0 14-24 34-24h14M68 50c12 0 14-8 34-8h14M68 50c12 0 14 8 34 8h14M68 50c12 0 14 24 34 24h14" />
          <rect x="116" y="21" width="20" height="10" rx="2" />
          <rect x="116" y="37" width="20" height="10" rx="2" />
          <rect x="116" y="53" width="20" height="10" rx="2" />
          <rect x="116" y="69" width="20" height="10" rx="2" />
        </g>
      );
    case "fiber-cleaner":
      return (
        <g {...S}>
          <path d="M30 56l78-22a6 6 0 0 1 7 4l1.5 5a6 6 0 0 1-4 7.4L34 72z" />
          <path d="M116 42l14-4 2 7-14 4" />
          <path d="M132 40l8-2" />
          <path d="M44 58l2 8M56 54.5l2 8" opacity=".5" />
          <path d="M30 56l-8 2 4 15 8-1" />
        </g>
      );
    default:
      return (
        <g {...S}>
          <rect x="34" y="20" width="92" height="60" rx="4" />
          <rect x="62" y="36" width="36" height="28" rx="2" />
          <path d="M56 42h6M56 50h6M56 58h6M98 42h6M98 50h6M98 58h6" opacity=".6" />
        </g>
      );
  }
}

export function EquipmentIllustration({
  item,
  variant,
  className,
}: {
  item: { category: string; model: string; partNumber?: string | null; specs: string };
  variant: "card" | "page";
  className?: string;
}) {
  const kind = illustrationKind(item);
  const label = ILLUSTRATION_LABELS[kind];
  const { primary, extra } = illustrationFacts(item, parseSpecs(item.specs), variant === "page" ? 2 : 1);
  const page = variant === "page";
  return (
    <div
      data-illustration={kind}
      className={cn(
        "absolute inset-0 flex flex-col items-center justify-center bg-gradient-to-br from-secondary/70 via-muted to-secondary/40 text-center",
        page ? "gap-3 px-6 pb-8 pt-6" : "gap-1.5 px-4 pb-6 pt-9",
        className
      )}
    >
      <svg
        viewBox="0 0 160 96"
        role="img"
        aria-label={`Illustration: ${label.toLowerCase()}`}
        className={cn("w-auto text-primary/70", page ? "h-[34%] max-h-40" : "h-[38%]")}
      >
        <Drawing kind={kind} />
      </svg>
      <p className={cn("font-semibold uppercase tracking-wider text-muted-foreground", page ? "text-xs" : "text-[10px]")}>
        {label}
      </p>
      {primary && (
        <p className={cn("max-w-full", page ? "text-base" : "text-[13px]")}>
          <span className="text-muted-foreground">{primary.label}: </span>
          <span className="text-part font-semibold text-foreground">{primary.value}</span>
        </p>
      )}
      {extra.map((s) => (
        <p key={s.label} className={cn("max-w-full truncate text-muted-foreground", page ? "text-sm" : "text-xs")}>
          {s.label}: <span className="text-foreground/80">{s.value}</span>
        </p>
      ))}
      <p
        className={cn(
          "absolute bottom-2 right-3 text-muted-foreground/80",
          page ? "text-[11px]" : "text-[10px]"
        )}
      >
        Illustration — not a product photo
      </p>
    </div>
  );
}
