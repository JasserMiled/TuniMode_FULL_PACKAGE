export type DashboardPeriod = "day" | "month" | "year" | "all";

export type DashboardListingsBucket = {
  label: string;
  total: number;
  active: number;
  deleted: number;
};

export type DashboardOrdersBucket = {
  label: string;
  total: number;
  counts: Record<string, number>;
};

export type DashboardRevenueBucket = {
  label: string;
  total: number;
};

export type DashboardAccountsBucket = {
  label: string;
  total: number;
  sellers: number;
  buyers: number;
  admins: number;
  support: number;
};

export type DashboardStats = {
  listings: {
    total: number;
    active: number;
    deleted: number;
    buckets: DashboardListingsBucket[];
    period: DashboardPeriod;
    allTime?: {
      total: number;
      active: number;
      deleted: number;
    };
  };
  orders: {
    total: number;
    delivery: number;
    pickup: number;
    byStatus: Record<string, number>;
    buckets: DashboardOrdersBucket[];
    period: DashboardPeriod;
    allTime?: {
      total: number;
      delivery: number;
      pickup: number;
      byStatus: Record<string, number>;
    };
  };
  revenue: {
    total: number;
    completedTotal: number;
    returnedTotal: number;
    deliveryPaidTotal: number;
    totalCommission: number;
    sellerProtectionFeeTotal: number;
    platformFeeTotal: number;
    buckets: DashboardRevenueBucket[];
    period: DashboardPeriod;
    allTime?: {
      total: number;
      completedTotal: number;
      returnedTotal: number;
      deliveryPaidTotal: number;
      totalCommission: number;
      sellerProtectionFeeTotal: number;
      platformFeeTotal: number;
    };
  };
  accounts: {
    total: number;
    sellers: number;
    buyers: number;
    admins: number;
    support: number;
    buckets: DashboardAccountsBucket[];
    period: DashboardPeriod;
    allTime?: {
      total: number;
      sellers: number;
      buyers: number;
      admins: number;
      support: number;
    };
  };
};

export const createEmptyDashboardStats = (
  period: DashboardPeriod
): DashboardStats => ({
  listings: {
    total: 0,
    active: 0,
    deleted: 0,
    buckets: [],
    period,
    allTime: {
      total: 0,
      active: 0,
      deleted: 0,
    },
  },
  orders: {
    total: 0,
    delivery: 0,
    pickup: 0,
    byStatus: {},
    buckets: [],
    period,
    allTime: {
      total: 0,
      delivery: 0,
      pickup: 0,
      byStatus: {},
    },
  },
  revenue: {
    total: 0,
    completedTotal: 0,
    returnedTotal: 0,
    deliveryPaidTotal: 0,
    totalCommission: 0,
    sellerProtectionFeeTotal: 0,
    platformFeeTotal: 0,
    buckets: [],
    period,
    allTime: {
      total: 0,
      completedTotal: 0,
      returnedTotal: 0,
      deliveryPaidTotal: 0,
      totalCommission: 0,
      sellerProtectionFeeTotal: 0,
      platformFeeTotal: 0,
    },
  },
  accounts: {
    total: 0,
    sellers: 0,
    buyers: 0,
    admins: 0,
    support: 0,
    buckets: [],
    period,
    allTime: {
      total: 0,
      sellers: 0,
      buyers: 0,
      admins: 0,
      support: 0,
    },
  },
});
