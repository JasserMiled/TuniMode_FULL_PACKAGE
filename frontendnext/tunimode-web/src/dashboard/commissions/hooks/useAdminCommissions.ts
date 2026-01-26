import { useMemo } from "react";
import { useQuery } from "@tanstack/react-query";

import { commissionsClient } from "@/src/services/commissionsClient";
import { getYearlyTotals } from "@/src/dashboard/commissions/domain/commissionsDomain";

export type CommissionFilters = {
  month: string;
  status: string;
  seller: string;
};

export const useAdminCommissions = (filters: CommissionFilters) => {
  const query = useQuery({
    queryKey: ["admin-commissions", filters.month, filters.status, filters.seller],
    queryFn: () =>
      commissionsClient.fetchAdminCommissions({
        month: filters.month || undefined,
        status: filters.status === "all" ? undefined : filters.status,
        seller: filters.seller || undefined,
      }),
  });

  const rows = query.data?.commissions ?? [];
  const summary = query.data?.summary;
  const yearlyTotals = useMemo(() => getYearlyTotals(rows), [rows]);

  return {
    rows,
    summary,
    yearlyTotals,
    isLoading: query.isLoading,
    error: query.error,
  };
};
