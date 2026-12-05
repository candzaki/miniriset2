import { SonarGrid, type SonarGridProps } from "@/components/ui/sonar-grid";
import { cn } from "@/lib/utils";

export interface DottedSurfaceProps extends SonarGridProps {
  /** Include a protective radial scrim behind foreground content. */
  withScrim?: boolean;
}

/**
 * DottedSurface: Perspective-calibrated dotted surface wrapper powered by
 * SonarGrid wavefronts with a high-contrast reading scrim.
 */
export function DottedSurface({
  withScrim = true,
  spacing = 26,
  dotRadius = 1.3,
  baseOpacity = 0.2,
  className,
  children,
  ...rest
}: DottedSurfaceProps) {
  return (
    <SonarGrid
      spacing={spacing}
      dotRadius={dotRadius}
      baseOpacity={baseOpacity}
      className={cn("ui21-dotted-surface", className)}
      {...rest}
    >
      {withScrim && (
        <div aria-hidden="true" className="ui21-dotted-scrim" />
      )}
      {children}
    </SonarGrid>
  );
}
