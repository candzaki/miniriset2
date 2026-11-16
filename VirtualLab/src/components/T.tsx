import { useI18n, type FillMap } from "@/lib/i18n";

/** Teks kamus: `<T k="nav.lab" />` setara `t("nav.lab")` vanilla. */
export function T({ k, map, as: Tag = "span", ...rest }: {
  k: string;
  map?: FillMap;
  as?: "span" | "div" | "li" | "strong" | "em" | "small";
} & React.HTMLAttributes<HTMLElement>) {
  const { t } = useI18n();
  return <Tag {...rest}>{t(k, map)}</Tag>;
}
