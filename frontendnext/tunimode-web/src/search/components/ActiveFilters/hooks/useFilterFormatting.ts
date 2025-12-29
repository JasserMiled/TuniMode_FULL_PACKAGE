"use client";

import { useCallback } from "react";

import { sanitizeList, sanitizeText } from "@/src/utils/sanitize";

export const useFilterFormatting = () => {
  const formatText = useCallback((value?: string | null): string => {
    return sanitizeText(value ?? "");
  }, []);

  const formatList = useCallback((values?: Array<string | null | undefined>): string => {
    return sanitizeList(values);
  }, []);

  const sanitizeValue = useCallback((value: string) => sanitizeText(value), []);

  return { formatText, formatList, sanitizeValue };
};
