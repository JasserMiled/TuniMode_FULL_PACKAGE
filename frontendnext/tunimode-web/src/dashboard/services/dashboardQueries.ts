import { dashboardClient } from "./dashboardClient";
import { dashboardQueryKeys } from "./dashboardQueryKeys";
import { DashboardPeriod } from "./dashboardTypes";

export const dashboardQueryOptions = (
  period: DashboardPeriod,
  referenceDate: Date
) => ({
  queryKey: dashboardQueryKeys.adminDashboard(period, referenceDate.toISOString()),
  queryFn: () => dashboardClient.fetchDashboardStats(period, referenceDate),
});
