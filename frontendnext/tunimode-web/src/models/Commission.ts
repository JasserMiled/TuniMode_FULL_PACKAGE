export type CommissionStatus = "paid" | "unpaid" | "overdue";

export type CommissionSummary = {
  totalCommission: number;
  unpaidCommission: number;
  lastPaymentDate: string | null;
  thisMonthCommission?: number;
};

export type SellerCommission = {
  sellerUserId: number;
  commissionMonth: string;
  totalSales: number;
  totalOrders: number;
  sellerProtectionTotal: number;
  platformFeeTotal: number;
  totalCommission: number;
  isPaid: boolean;
  paidAt: string | null;
  status: CommissionStatus;
  sellerName?: string | null;
  sellerEmail?: string | null;
  shopName?: string | null;
};

export type CommissionResponse = {
  summary: CommissionSummary;
  commissions: SellerCommission[];
};
