import { useEffect, useState } from "react";

import {
  supportPanelClient,
  SupportPanelTable,
} from "@/src/services/supportPanelClient";

export const useSupportMetadata = () => {
  const [tables, setTables] = useState<SupportPanelTable[]>([]);
  const [defaultSelectedTable, setDefaultSelectedTable] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let isMounted = true;
    const loadMetadata = async () => {
      setLoading(true);
      try {
        const payload = await supportPanelClient.fetchMetadata();
        if (!isMounted) return;
        setTables(payload.tables ?? []);
        setDefaultSelectedTable(payload.tables?.[0]?.name ?? "");
      } catch (err) {
        if (!isMounted) return;
        setError((err as Error).message);
      } finally {
        if (isMounted) setLoading(false);
      }
    };

    void loadMetadata();
    return () => {
      isMounted = false;
    };
  }, []);

  return { tables, defaultSelectedTable, loading, error };
};
