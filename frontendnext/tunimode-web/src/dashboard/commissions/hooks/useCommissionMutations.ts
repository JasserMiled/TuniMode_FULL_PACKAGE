import { useMutation, useQueryClient } from "@tanstack/react-query";

import { commissionsClient } from "@/src/services/commissionsClient";
import type { SellerCommission } from "@/src/models/Commission";

export const useCommissionMutations = () => {
  const queryClient = useQueryClient();

  const generateMutation = useMutation({
    mutationFn: (month?: string) =>
      commissionsClient.generateMonthlyCommissions(month),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["admin-commissions"] });
    },
  });

  const payMutation = useMutation({
    mutationFn: (payload: { sellerUserId: number; commissionMonth: string }) =>
      commissionsClient.payCommission(payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["admin-commissions"] });
    },
  });

  const generateMonthlyCommissions = (month?: string) => {
    generateMutation.mutate(month);
  };

  const payCommission = (row: SellerCommission) => {
    payMutation.mutate({
      sellerUserId: row.sellerUserId,
      commissionMonth: row.commissionMonth,
    });
  };

  return {
    generateMonthlyCommissions,
    payCommission,
    isGenerating: generateMutation.isPending,
    isPaying: payMutation.isPending,
  };
};
