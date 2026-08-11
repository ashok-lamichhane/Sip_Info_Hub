import { useEffect, useState } from "react";
import { loadFundData, scheduleDailyRefresh, DATA_SOURCES } from "../services/fundData";

export default function useFundData() {
  const [funds, setFunds] = useState([]);
  const [loading, setLoading] = useState(true);
  const [lastUpdated, setLastUpdated] = useState(null);
  const [sourceLabel, setSourceLabel] = useState(DATA_SOURCES.primaryName);
  const [sourceUrl, setSourceUrl] = useState(DATA_SOURCES.primaryUrl);
  const [error, setError] = useState(null);

  useEffect(() => {
    let active = true;

    async function load(forceRefresh = false) {
      setLoading(true);
      const result = await loadFundData({ forceRefresh });
      if (!active) return;
      setFunds(result.funds || []);
      setLastUpdated(result.lastUpdated);
      setSourceLabel(result.sourceLabel || DATA_SOURCES.primaryName);
      setSourceUrl(result.sourceUrl || DATA_SOURCES.primaryUrl);
      setError(result.error || null);
      setLoading(false);
    }

    load(false);

    const refreshTimer = scheduleDailyRefresh(() => {
      load(true);
    });

    return () => {
      active = false;
      if (refreshTimer) window.clearTimeout(refreshTimer);
    };
  }, []);

  return {
    funds,
    loading,
    lastUpdated,
    sourceLabel,
    sourceUrl,
    error,
    setFunds,
    setLastUpdated,
  };
}
