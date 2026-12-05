"use client";

import * as React from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { cn } from "@/lib/utils";

export interface BottomNavItem {
  id: string;
  label: string;
  badge?: string;
  icon: React.ReactNode;
  onClick: () => void;
  active?: boolean;
}

export interface BottomNavBarProps {
  items: BottomNavItem[];
  ariaLabel?: string;
  className?: string;
}

/**
 * BottomNavBar (21st.dev @arunachalam/components/bottom-nav-bar)
 * Touch-friendly pill bottom navigation bar with Framer Motion (`motion/react`)
 * expanding active tab labels, smooth spring layout indicator, and icon bounce.
 */
export function BottomNavBar({
  items,
  ariaLabel = "Bottom Navigation Bar",
  className,
}: BottomNavBarProps) {
  const [hoveredId, setHoveredId] = React.useState<string | null>(null);
  const reduce = useReducedMotion();

  return (
    <nav
      className={cn("ui21-bottom-nav-bar print:hidden", className)}
      aria-label={ariaLabel}
    >
      <div className="ui21-bottom-nav-inner">
        {items.map((item) => {
          const isExpanded = Boolean(item.active || hoveredId === item.id);
          return (
            <motion.button
              key={item.id}
              type="button"
              layout={!reduce}
              onClick={item.onClick}
              onMouseEnter={() => setHoveredId(item.id)}
              onMouseLeave={() => setHoveredId(null)}
              onFocus={() => setHoveredId(item.id)}
              onBlur={() => setHoveredId(null)}
              className={cn(
                "ui21-bnav-btn",
                item.active && "is-active",
                isExpanded && "is-expanded",
              )}
              aria-label={item.label}
              title={item.label}
            >
              {item.active && (
                <motion.span
                  layoutId="ui21-bnav-active-pill"
                  className="ui21-bnav-pill-bg"
                  transition={{ type: "spring", stiffness: 380, damping: 28 }}
                  aria-hidden="true"
                />
              )}
              <span className="ui21-bnav-icon-wrap" aria-hidden="true">
                {item.icon}
                {item.badge && (
                  <span className="ui21-bnav-badge mono">{item.badge}</span>
                )}
              </span>

              <AnimatePresence initial={false}>
                {isExpanded && (
                  <motion.span
                    key="label"
                    initial={reduce ? false : { width: 0, opacity: 0, marginLeft: 0 }}
                    animate={{ width: "auto", opacity: 1, marginLeft: 6 }}
                    exit={reduce ? undefined : { width: 0, opacity: 0, marginLeft: 0 }}
                    transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
                    className="ui21-bnav-label"
                  >
                    {item.label}
                  </motion.span>
                )}
              </AnimatePresence>
            </motion.button>
          );
        })}
      </div>
    </nav>
  );
}
