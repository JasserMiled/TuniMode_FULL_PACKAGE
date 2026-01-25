import { DashboardPeriod } from "./dashboardTypes";

export const dashboardQueryKeys = {
  adminDashboard: (period: DashboardPeriod, referenceDate: string) =>
    ["admin-dashboard", period, referenceDate] as const,
};
