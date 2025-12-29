import { SellerClientStat } from "@/src/models/SellerStats";
import { paginate } from "../../utils/utilsStats";

export const paginateClients = (
  clients: SellerClientStat[],
  page: number,
  pageSize: number
) => paginate(clients, page, pageSize);
