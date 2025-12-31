import type { Color } from "@/src/models/Color";
import { sanitizeText } from "@/src/utils/sanitize";

export type SanitizedOption = {
  raw: string;
  label: string;
  hex_code: string;
  available?: boolean;
};

export const sanitizeColorOptions = (colors: Color[] = []): SanitizedOption[] =>
  colors.map((color) => ({
    raw: String(color.id),
    label: sanitizeText(color.name),
    hex_code: color.hex_code,
  }));
