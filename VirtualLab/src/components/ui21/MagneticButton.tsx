import { useRef } from "react";
import { motion, useMotionValue, useReducedMotion, useSpring } from "motion/react";
import { cn } from "@/lib/utils";

export interface MagneticButtonProps extends React.ComponentProps<"button"> {
  /** Strength of magnetic pull (0.1 to 0.4). */
  pull?: number;
}

/**
 * MagneticButton: 21st.dev spring-physics button that subtly pulls toward
 * the pointer and rebounds with damped harmonic motion on leave.
 */
export function MagneticButton({
  pull = 0.24,
  className,
  children,
  onPointerMove,
  onPointerLeave,
  ...rest
}: MagneticButtonProps) {
  const ref = useRef<HTMLButtonElement | null>(null);
  const reduce = useReducedMotion();
  const x = useMotionValue(0);
  const y = useMotionValue(0);
  const springX = useSpring(x, { stiffness: 260, damping: 18, mass: 0.5 });
  const springY = useSpring(y, { stiffness: 260, damping: 18, mass: 0.5 });

  const handleMove = (e: React.PointerEvent<HTMLButtonElement>) => {
    if (!reduce && ref.current && !rest.disabled) {
      const r = ref.current.getBoundingClientRect();
      const dx = e.clientX - (r.left + r.width / 2);
      const dy = e.clientY - (r.top + r.height / 2);
      x.set(dx * pull);
      y.set(dy * pull);
    }
    onPointerMove?.(e);
  };

  const handleLeave = (e: React.PointerEvent<HTMLButtonElement>) => {
    x.set(0);
    y.set(0);
    onPointerLeave?.(e);
  };

  return (
    <motion.button
      ref={ref}
      style={reduce ? undefined : { x: springX, y: springY }}
      whileTap={reduce || rest.disabled ? undefined : { scale: 0.97 }}
      onPointerMove={handleMove}
      onPointerLeave={handleLeave}
      className={cn("ui21-magnetic-btn", className)}
      {...(rest as React.ComponentProps<typeof motion.button>)}
    >
      {children}
    </motion.button>
  );
}
