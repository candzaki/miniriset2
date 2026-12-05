import type { ReactNode } from "react";
import { motion, useReducedMotion } from "motion/react";

export interface StaggerRevealProps {
  children: ReactNode;
  className?: string;
  delay?: number;
}

/**
 * StaggerReveal: 21st.dev spring-choreographed scroll reveal wrapper
 * that respects prefers-reduced-motion.
 */
export function StaggerReveal({
  children,
  className,
  delay = 0,
}: StaggerRevealProps) {
  const reduce = useReducedMotion();

  if (reduce) {
    return <div className={className}>{children}</div>;
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 14 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.12 }}
      transition={{
        type: "spring",
        stiffness: 210,
        damping: 24,
        delay,
      }}
      className={className}
    >
      {children}
    </motion.div>
  );
}
