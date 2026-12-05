import { useRef, type CSSProperties } from "react";
import { cn } from "@/lib/utils";

export interface SpotlightCardProps extends React.ComponentProps<"div"> {
  /** Monospace register tag at the top of the card. */
  registerCode?: string;
}

/**
 * SpotlightCard: Cursor-tracking border highlight card on a solid slate
 * surface (obeying R-10/R-13 dose caps: no backdrop blur or diffuse halo).
 */
export function SpotlightCard({
  registerCode,
  className,
  children,
  onPointerMove,
  ...rest
}: SpotlightCardProps) {
  const ref = useRef<HTMLDivElement>(null);

  const handleMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const el = ref.current;
    if (el) {
      const r = el.getBoundingClientRect();
      el.style.setProperty("--spot-x", `${e.clientX - r.left}px`);
      el.style.setProperty("--spot-y", `${e.clientY - r.top}px`);
    }
    onPointerMove?.(e);
  };

  return (
    <div
      ref={ref}
      onPointerMove={handleMove}
      style={{ "--spot-x": "50%", "--spot-y": "50%" } as CSSProperties}
      className={cn("ui21-spotlight-card", className)}
      {...rest}
    >
      {registerCode && (
        <span className="ledger-index ui21-spotlight-reg">{registerCode}</span>
      )}
      {children}
    </div>
  );
}
