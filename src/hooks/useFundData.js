import { useEffect, useState } from "react";
import { loadFundData, DATA_SOURCES } from "../services/fundData";

// One request per page load, shared by every page.
let pending = null;
function getData() {
  if (!pending) pending = loadFundData();
  return pending;
}

export default function useFundData() {
  const [state, setState] = useState({
    funds: [],
    loading: true,
    fetchedAt: null,
    latestNavDate: null,
    sourceLabel: DATA_SOURCES.primaryName,
    sourceUrl: DATA_SOURCES.primaryUrl,
    error: null,
  });

  useEffect(() => {
    let active = true;
    getData().then((result) => {
      if (active) setState({ ...result, loading: false, error: result.error || null });
    });
    return () => {
      active = false;
    };
  }, []);

  return state;
}
