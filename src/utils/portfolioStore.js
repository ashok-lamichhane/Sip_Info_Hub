// Local-only portfolio storage. No backend required for the MVP —
// everything lives in the browser's localStorage. Swap this module out
// for real API calls when you add accounts/sync.

const KEY = "sip-nepal.portfolio.v1";

export function loadHoldings() {
  try {
    const raw = localStorage.getItem(KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

export function saveHoldings(holdings) {
  localStorage.setItem(KEY, JSON.stringify(holdings));
}

export function addHolding(holding) {
  const holdings = loadHoldings();
  const withId = { ...holding, id: crypto.randomUUID() };
  const next = [...holdings, withId];
  saveHoldings(next);
  return next;
}

export function removeHolding(id) {
  const next = loadHoldings().filter((h) => h.id !== id);
  saveHoldings(next);
  return next;
}
