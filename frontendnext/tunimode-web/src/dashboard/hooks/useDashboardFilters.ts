import { useMemo, useState } from "react";
import { DashboardPeriod } from "../services/dashboardTypes";

export type DashboardTabKey =
  | "listings"
  | "orders"
  | "revenue"
  | "commissions"
  | "accounts";

export const useDashboardFilters = () => {
  const [activeTab, setActiveTab] = useState<DashboardTabKey>("listings");
  const [period, setPeriod] = useState<DashboardPeriod>("day");

  const periodOptions = useMemo(
    () => [
      { key: "day" as const, label: "Par jour" },
      { key: "month" as const, label: "Par mois" },
      { key: "year" as const, label: "Par année" },
      { key: "all" as const, label: "Toute la période" },
    ],
    []
  );

  return {
    activeTab,
    setActiveTab,
    period,
    setPeriod,
    periodOptions,
  };
};
