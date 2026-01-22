import { API_BASE_URL, apiFetch, handleResponse } from "@/src/services/httpClient";

export type SupportPanelColumn = {
  name: string;
  dataType: string;
  isNullable: boolean;
  isSearchable: boolean;
  isSortable: boolean;
};

export type SupportPanelTable = {
  name: string;
  label: string;
  primaryKey: string;
  columns: SupportPanelColumn[];
  defaultColumns: string[];
  editableColumns: string[];
};

export type SupportPanelMetadata = {
  tables: SupportPanelTable[];
};

export type SupportPanelData = {
  table: string;
  columns: string[];
  rows: Record<string, unknown>[];
  total: number;
  page: number;
  pageSize: number;
};

export type SupportPanelQuery = {
  table: string;
  page?: number;
  pageSize?: number;
  search?: string;
  sortBy?: string;
  sortDir?: "asc" | "desc";
  columns?: string[];
};

export type SupportPanelUpdatePayload = {
  table: string;
  id: string | number;
  column: string;
  value: unknown;
};

export const supportPanelClient = {
  async fetchMetadata(): Promise<SupportPanelMetadata> {
    const res = await apiFetch(`${API_BASE_URL}/api/admin/support/metadata`);
    return handleResponse(res, "Impossible de charger les métadonnées");
  },
  async fetchData(query: SupportPanelQuery): Promise<SupportPanelData> {
    const params = new URLSearchParams();
    params.set("table", query.table);
    if (query.page) params.set("page", String(query.page));
    if (query.pageSize) params.set("pageSize", String(query.pageSize));
    if (query.search) params.set("search", query.search);
    if (query.sortBy) params.set("sortBy", query.sortBy);
    if (query.sortDir) params.set("sortDir", query.sortDir);
    if (query.columns && query.columns.length) {
      params.set("columns", query.columns.join(","));
    }

    const res = await apiFetch(
      `${API_BASE_URL}/api/admin/support/data?${params.toString()}`
    );
    return handleResponse(res, "Impossible de charger les données");
  },
  async updateCell(payload: SupportPanelUpdatePayload): Promise<{
    table: string;
    column: string;
    value: unknown;
    id: string | number;
  }> {
    const res = await apiFetch(`${API_BASE_URL}/api/admin/support/update`, {
      method: "PATCH",
      json: payload,
    });
    return handleResponse(res, "Impossible de mettre à jour la valeur");
  },
};
