import { useEffect, useState } from "react";

import {
  supportPanelClient,
  SupportPanelData,
} from "@/src/services/supportPanelClient";

type UseSupportTableDataOptions = {
  selectedTable: string;
  page: number;
  pageSize: number;
  searchTerm: string;
  sortBy?: string;
  sortDir: "asc" | "desc";
  columns: string[];
};

export const useSupportTableData = ({
  selectedTable,
  page,
  pageSize,
  searchTerm,
  sortBy,
  sortDir,
  columns,
}: UseSupportTableDataOptions) => {
  const [data, setData] = useState<SupportPanelData | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!selectedTable || !columns.length) return;
    let isMounted = true;

    const loadData = async () => {
      setLoading(true);
      setError(null);
      try {
        const payload = await supportPanelClient.fetchData({
          table: selectedTable,
          page,
          pageSize,
          search: searchTerm,
          sortBy,
          sortDir,
          columns,
        });
        if (!isMounted) return;
        setData(payload);
      } catch (err) {
        if (!isMounted) return;
        setError((err as Error).message);
      } finally {
        if (isMounted) setLoading(false);
      }
    };

    void loadData();
    return () => {
      isMounted = false;
    };
  }, [selectedTable, page, pageSize, searchTerm, sortBy, sortDir, columns]);

  const total = data?.total ?? 0;
  const totalPages = Math.max(Math.ceil(total / pageSize), 1);

  return { data, setData, loading, error, setError, total, totalPages };
};
