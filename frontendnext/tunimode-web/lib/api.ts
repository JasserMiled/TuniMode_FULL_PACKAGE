import { listingsClient } from "@/src/services/listingsClient";

export async function fetchListings(params = {}) {
  return listingsClient.fetchListings(params);
}
