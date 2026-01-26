import { formatStatus, totalFromCounts } from "../../../../utils/utilsStats";
import { OrdersBucket, OrdersChartDatum } from "./types";

export const getChartData = (displayBuckets: OrdersBucket[]) =>
  displayBuckets.map<OrdersChartDatum>((bucket) => ({
    label: bucket.label,
    total: totalFromCounts(bucket.counts),
    completed: bucket.counts.completed ?? 0,
    returned: bucket.counts.returned ?? 0,
    ...bucket.counts,
  }));

export const formatEvolutionLabel = (name: string) => {
  if (name === "created") return "Créées";
  if (name === "completed") return "Terminées";
  if (name === "returned") return "Retournées";
  return formatStatus(name);
};
