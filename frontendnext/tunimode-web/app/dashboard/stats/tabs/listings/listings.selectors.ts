import { ListingStats } from "@/src/models/SellerStats";

type SortKey = "date" | "orders" | "status";

type SortDir = "asc" | "desc";

export const sortListings = (
  listings: ListingStats[],
  sortBy: SortKey,
  sortDir: SortDir
) => {
  const direction = sortDir === "asc" ? 1 : -1;

  return [...listings].sort((a, b) => {
    if (sortBy === "orders") {
      return direction * (a.totalOrders - b.totalOrders);
    }
    if (sortBy === "status") {
      return direction * a.status.localeCompare(b.status);
    }
    const da = a.createdAt ? new Date(a.createdAt).getTime() : 0;
    const db = b.createdAt ? new Date(b.createdAt).getTime() : 0;
    return direction * (da - db);
  });
};
