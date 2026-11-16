import { cn } from "@/lib/utils";
import { ICON_PATHS } from "@/lib/icon-paths";

/* Nama ikon dituliskan sebagai union agar salah ketik tertangkap
   saat build; isinya tetap string SVG verbatim dari js/icons.js. */
export type IconName =
  | "wood" | "molecule" | "leaf" | "layers" | "chart" | "target" | "flask"
  | "compass" | "info" | "bulb" | "sun" | "moon" | "play" | "check"
  | "alert" | "download" | "arrow-up" | "book";

interface IconProps extends Omit<React.SVGProps<SVGSVGElement>, "children"> {
  name: IconName;
  className?: string;
  decorative?: boolean;
}

export function Icon({ name, className, decorative = true, ...rest }: IconProps) {
  const body = ICON_PATHS[name];
  if (!body) return null;
  return (
    <svg
      className={cn("ico", className)}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.8}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden={decorative ? "true" : undefined}
      role={decorative ? undefined : "img"}
      // Markup sumber berasal dari repo ini sendiri, bukan input pengguna.
      dangerouslySetInnerHTML={{ __html: body }}
      {...rest}
    />
  );
}
