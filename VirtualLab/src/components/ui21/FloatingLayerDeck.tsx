import type { ReactNode } from "react";
import { Daisy } from "@/components/ui/huggo-tape-template";
import { cn } from "@/lib/utils";

export interface FloatingLayerDeckProps {
  children: ReactNode;
  sectionCode?: string;
  className?: string;
}

const DECK_DOT_COLOR: Record<string, string> = {
  "01": "#c9f227",
  "02": "#ffd51f",
  "03": "#ff7a1a",
  "04": "#ff6fb0",
  "05": "#ffd51f",
  "06": "#c9f227",
  "07": "#ff6fb0",
  "08": "#ff7a1a",
  "09": "#94a3b8",
};

/**
 * Clean, grounded Huggo Tape tactile sheet (no dizzying 3D tilt,
 * balanced masking-tape seam, subtle daisy accent, crisp paper surface).
 */
export function FloatingLayerDeck({
  children,
  sectionCode,
  className,
}: FloatingLayerDeckProps) {
  const idx = sectionCode?.slice(0, 2) ?? "01";
  const dotColor = DECK_DOT_COLOR[idx] ?? "#ffd51f";

  return (
    <div className={cn("floating-deck-shell", className)}>
      <div className="deck-top-seam-tape print:hidden" aria-hidden="true">
        <span className="deck-top-seam-print">
          SECANG LAB ✦ BRAZILEIN 540 NM ✦ GREEN CHEMISTRY ✦ SECANG LAB ✦
        </span>
      </div>

      <span className="deck-daisy-sticker print:hidden" aria-hidden="true">
        <Daisy petals={8} color="#ffd51f" center="#ff7a1a" className="deck-daisy-svg" />
      </span>

      {sectionCode && (
        <div className="deck-horizon-bar print:hidden" aria-hidden="true">
          <span className="deck-horizon-code mono">{sectionCode}</span>
          <span className="deck-horizon-badge-wrap">
            <span className="deck-horizon-roll">
              <svg width="20" height="20" viewBox="0 0 20 20" fill="none" aria-hidden="true">
                <circle cx="10" cy="10" r="8.5" fill={dotColor} stroke="#3b1d0a" strokeWidth="2" />
                <circle cx="10" cy="10" r="3.5" fill="#fffaf0" stroke="#3b1d0a" strokeWidth="1.5" />
              </svg>
            </span>
            <span className="deck-horizon-tag mono">VIRTUAL LAB SECANG</span>
          </span>
        </div>
      )}

      <div className="deck-surface-body">{children}</div>
    </div>
  );
}
