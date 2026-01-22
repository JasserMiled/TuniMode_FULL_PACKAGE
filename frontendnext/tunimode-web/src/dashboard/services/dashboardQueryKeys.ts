import { DashboardPeriod } from "./dashboardTypes";

export const dashboardQueryKeys = {
  adminDashboard: (period: DashboardPeriod) =>
    ["admin-dashboard", period] as const,
};
