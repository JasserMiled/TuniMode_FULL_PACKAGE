import { dashboardClient } from "./dashboardClient";
import { dashboardQueryKeys } from "./dashboardQueryKeys";
import { DashboardPeriod } from "./dashboardTypes";

export const dashboardQueryOptions = (period: DashboardPeriod) => ({
  queryKey: dashboardQueryKeys.adminDashboard(period),
  queryFn: () => dashboardClient.fetchDashboardStats(period),
});
