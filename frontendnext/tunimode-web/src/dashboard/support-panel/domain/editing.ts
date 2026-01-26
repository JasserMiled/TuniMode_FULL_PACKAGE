import type { SupportPanelTable } from "@/src/services/supportPanelClient";

import { isBooleanType, isIntegerType, isNumericType } from "./dataTypes";

export const normalizeInputValue = (
  rawValue: string | number | boolean | null,
  columnMeta?: SupportPanelTable["columns"][number]
) => {
  if (rawValue === null || rawValue === undefined || rawValue === "") {
    return null;
  }
  if (isBooleanType(columnMeta?.dataType)) {
    return Boolean(rawValue);
  }
  if (isIntegerType(columnMeta?.dataType)) {
    return Number(rawValue);
  }
  if (isNumericType(columnMeta?.dataType)) {
    return Number(rawValue);
  }
  return String(rawValue);
};

export const validateEditableValue = (
  rawValue: string | number | boolean | null,
  columnMeta?: SupportPanelTable["columns"][number]
) => {
  if (isIntegerType(columnMeta?.dataType) && rawValue !== null && rawValue !== "") {
    const numericValue = String(rawValue).trim();
    if (numericValue && !/^-?\d+$/.test(numericValue)) {
      return "La valeur doit être un entier.";
    }
  }

  if (isNumericType(columnMeta?.dataType) && rawValue !== null && rawValue !== "") {
    const numericValue = Number(rawValue);
    if (!Number.isFinite(numericValue)) {
      return "La valeur doit être un nombre.";
    }
  }

  return null;
};

export const getEditableInputConfig = (dataType?: string) => {
  if (isIntegerType(dataType)) {
    return { inputType: "number", step: "1", inputMode: "numeric" } as const;
  }
  if (isNumericType(dataType)) {
    return { inputType: "number", step: "any", inputMode: undefined } as const;
  }
  return { inputType: "text", step: undefined, inputMode: undefined } as const;
};
