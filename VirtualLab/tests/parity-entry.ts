import { compute, labToCssColor, spectrumSeries } from "@/lib/model";
import { phColor } from "@/lib/indicator-color";
import { buildFixture, vanillaExpression } from "./fixture-cases";

export function reactFixture(): string {
  return buildFixture(compute, spectrumSeries, labToCssColor, phColor);
}

export { vanillaExpression };
