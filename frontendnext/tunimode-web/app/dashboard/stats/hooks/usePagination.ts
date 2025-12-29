"use client";

import { useMemo } from "react";

type UsePaginationParams = {
  totalItems: number;
  pageSize: number;
  page: number;
};

type UsePaginationResult = {
  totalPages: number;
  currentPage: number;
  rangeStart: number;
  rangeEnd: number;
};

export default function usePagination({
  totalItems,
  pageSize,
  page,
}: UsePaginationParams): UsePaginationResult {
  return useMemo(() => {
    const totalPages = Math.max(1, Math.ceil(totalItems / pageSize));
    const currentPage = Math.min(Math.max(page, 1), totalPages);

    const rangeStart = totalItems === 0 ? 0 : (currentPage - 1) * pageSize + 1;
    const rangeEnd = Math.min(rangeStart + pageSize - 1, totalItems);

    return {
      totalPages,
      currentPage,
      rangeStart,
      rangeEnd,
    };
  }, [page, pageSize, totalItems]);
}
