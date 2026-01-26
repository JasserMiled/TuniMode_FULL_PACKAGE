import { useMemo, useState } from "react";
import { useQuery } from "@tanstack/react-query";

import { commissionsClient } from "@/src/services/commissionsClient";
import { getDetailTotals } from "@/src/dashboard/commissions/domain/commissionsDomain";

export const useCommissionDetails = () => {
  const [selectedSeller, setSelectedSeller] = useState<number | null>(null);

  const detailQuery = useQuery({
    queryKey: ["admin-commissions", "detail", selectedSeller],
    queryFn: () =>
      commissionsClient.fetchAdminCommissions({
        seller: selectedSeller ? String(selectedSeller) : undefined,
      }),
    enabled: Boolean(selectedSeller),
  });

  const detailRows = detailQuery.data?.commissions ?? [];
  const detailTotals = useMemo(() => getDetailTotals(detailRows), [detailRows]);

  return {
    selectedSeller,
    setSelectedSeller,
    detailRows,
    detailTotals,
    isLoading: detailQuery.isLoading,
  };
};
