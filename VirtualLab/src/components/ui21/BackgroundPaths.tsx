import { cn } from "@/lib/utils";

export interface BackgroundPathsProps extends React.ComponentProps<"div"> {
  /** Number of orbital electron/diffusion trajectories. */
  pathCount?: number;
}

/**
 * BackgroundPaths: Subtle SVG molecular orbital trajectories behind the
 * simulation workbench. Pure static/CSS geometry with zero endless distracting loops.
 */
export function BackgroundPaths({
  pathCount = 6,
  className,
  ...rest
}: BackgroundPathsProps) {
  const paths = Array.from({ length: pathCount }, (_, i) => {
    const yOffset = i * 24;
    return {
      id: i,
      d: `M -60 ${120 + yOffset} C ${220 + i * 30} ${40 - yOffset * 0.5}, ${540 - i * 25} ${260 + yOffset * 0.6}, 1020 ${90 + yOffset}`,
      opacity: 0.08 + i * 0.025,
    };
  });

  return (
    <div
      aria-hidden="true"
      className={cn("ui21-bg-paths", className)}
      {...rest}
    >
      <svg
        viewBox="0 0 960 320"
        fill="none"
        preserveAspectRatio="none"
        className="ui21-bg-paths-svg"
      >
        {paths.map((p) => (
          <path
            key={p.id}
            d={p.d}
            stroke="currentColor"
            strokeWidth={1}
            strokeOpacity={p.opacity}
          />
        ))}
      </svg>
    </div>
  );
}
