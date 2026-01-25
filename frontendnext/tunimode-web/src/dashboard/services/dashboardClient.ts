import { API_BASE_URL, apiFetch, handleResponse } from "@/src/services/httpClient";

import {
  createEmptyDashboardStats,
  DashboardPeriod,
  DashboardStats,
} from "./dashboardTypes";

const normalizeStats = (
  payload: Partial<DashboardStats> | null | undefined,
  period: DashboardPeriod
): DashboardStats => {
  const fallback = createEmptyDashboardStats(period);

  if (!payload) return fallback;

  return {
    listings: {
      total: payload.listings?.total ?? fallback.listings.total,
      active: payload.listings?.active ?? fallback.listings.active,
      deleted: payload.listings?.deleted ?? fallback.listings.deleted,
      buckets: payload.listings?.buckets ?? fallback.listings.buckets,
      period: payload.listings?.period ?? fallback.listings.period,
      allTime: payload.listings?.allTime ?? fallback.listings.allTime,
    },
    orders: {
      total: payload.orders?.total ?? fallback.orders.total,
      delivery: payload.orders?.delivery ?? fallback.orders.delivery,
      pickup: payload.orders?.pickup ?? fallback.orders.pickup,
      byStatus: payload.orders?.byStatus ?? fallback.orders.byStatus,
      buckets: payload.orders?.buckets ?? fallback.orders.buckets,
      period: payload.orders?.period ?? fallback.orders.period,
      allTime: payload.orders?.allTime ?? fallback.orders.allTime,
    },
    revenue: {
      total: payload.revenue?.total ?? fallback.revenue.total,
      completedTotal:
        payload.revenue?.completedTotal ?? fallback.revenue.completedTotal,
      returnedTotal: payload.revenue?.returnedTotal ?? fallback.revenue.returnedTotal,
      deliveryPaidTotal:
        payload.revenue?.deliveryPaidTotal ?? fallback.revenue.deliveryPaidTotal,
      totalCommission:
        payload.revenue?.totalCommission ?? fallback.revenue.totalCommission,
      sellerProtectionFeeTotal:
        payload.revenue?.sellerProtectionFeeTotal ??
        fallback.revenue.sellerProtectionFeeTotal,
      platformFeeTotal:
        payload.revenue?.platformFeeTotal ?? fallback.revenue.platformFeeTotal,
      buckets: payload.revenue?.buckets ?? fallback.revenue.buckets,
      period: payload.revenue?.period ?? fallback.revenue.period,
      allTime: payload.revenue?.allTime ?? fallback.revenue.allTime,
    },
    accounts: {
      total: payload.accounts?.total ?? fallback.accounts.total,
      sellers: payload.accounts?.sellers ?? fallback.accounts.sellers,
      buyers: payload.accounts?.buyers ?? fallback.accounts.buyers,
      admins: payload.accounts?.admins ?? fallback.accounts.admins,
      support: payload.accounts?.support ?? fallback.accounts.support,
      buckets: payload.accounts?.buckets ?? fallback.accounts.buckets,
      period: payload.accounts?.period ?? fallback.accounts.period,
      allTime: payload.accounts?.allTime ?? fallback.accounts.allTime,
    },
  };
};

export const dashboardClient = {
  async fetchDashboardStats(
    period: DashboardPeriod,
    referenceDate?: Date
  ): Promise<DashboardStats> {
    const query = new URLSearchParams({ period });
    if (referenceDate) {
      query.set("referenceDate", referenceDate.toISOString());
    }
    const res = await apiFetch(
      `${API_BASE_URL}/api/admin/dashboard?${query.toString()}`
    );
    const data = await handleResponse<Partial<DashboardStats>>(
      res,
      "Impossible de charger le tableau de bord."
    );

    return normalizeStats(data, period);
  },
};
