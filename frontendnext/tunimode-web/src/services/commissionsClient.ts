import { API_BASE_URL, apiFetch, handleResponse } from "@/src/services/httpClient";
import type { CommissionResponse, CommissionSummary, SellerCommission } from "@/src/models/Commission";

const normalizeCommission = (row: SellerCommission): SellerCommission => ({
  ...row,
  totalSales: Number(row.totalSales) || 0,
  totalOrders: Number(row.totalOrders) || 0,
  sellerProtectionTotal: Number(row.sellerProtectionTotal) || 0,
  platformFeeTotal: Number(row.platformFeeTotal) || 0,
  totalCommission: Number(row.totalCommission) || 0,
  isPaid: Boolean(row.isPaid),
});

const normalizeSummary = (summary?: Partial<CommissionSummary> | null): CommissionSummary => ({
  totalCommission: Number(summary?.totalCommission) || 0,
  unpaidCommission: Number(summary?.unpaidCommission) || 0,
  lastPaymentDate: summary?.lastPaymentDate ?? null,
  thisMonthCommission: Number(summary?.thisMonthCommission) || 0,
});

export const commissionsClient = {
  async fetchSellerCommissions(): Promise<CommissionResponse> {
    const res = await apiFetch(`${API_BASE_URL}/api/seller/commissions`);
    const data = await handleResponse<CommissionResponse>(
      res,
      "Impossible de charger vos commissions."
    );

    return {
      summary: normalizeSummary(data.summary),
      commissions: Array.isArray(data.commissions)
        ? data.commissions.map(normalizeCommission)
        : [],
    };
  },

  async fetchAdminCommissions(params?: {
    month?: string;
    status?: string;
    seller?: string;
  }): Promise<CommissionResponse> {
    const search = new URLSearchParams();
    if (params?.month) search.set("month", params.month);
    if (params?.status) search.set("status", params.status);
    if (params?.seller) search.set("seller", params.seller);

    const query = search.toString();
    const res = await apiFetch(
      `${API_BASE_URL}/api/admin/commissions${query ? `?${query}` : ""}`
    );
    const data = await handleResponse<CommissionResponse>(
      res,
      "Impossible de charger les commissions."
    );

    return {
      summary: normalizeSummary(data.summary),
      commissions: Array.isArray(data.commissions)
        ? data.commissions.map(normalizeCommission)
        : [],
    };
  },

  async generateMonthlyCommissions(month?: string): Promise<{
    inserted: number;
    commissionMonth: string | null;
  }> {
    const res = await apiFetch(`${API_BASE_URL}/api/admin/commissions/generate`, {
      method: "POST",
      json: month ? { commission_month: month } : {},
    });
    return handleResponse(res, "Impossible de générer les commissions.");
  },

  async payCommission(payload: {
    sellerUserId: number;
    commissionMonth: string;
  }): Promise<SellerCommission> {
    const res = await apiFetch(`${API_BASE_URL}/api/admin/commissions/pay`, {
      method: "POST",
      json: {
        seller_user_id: payload.sellerUserId,
        commission_month: payload.commissionMonth,
      },
    });
    const data = await handleResponse<SellerCommission>(
      res,
      "Impossible de marquer la commission comme payée."
    );
    return normalizeCommission(data);
  },
};
