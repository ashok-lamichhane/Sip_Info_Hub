// Holdings live only in this browser's localStorage. Nothing is sent anywhere.

const KEY = "sip-nepal.portfolio.v1";

function isValid(h) {
  return (
    h &&
    typeof h.id === "string" &&
    typeof h.fundId === "string" &&
    Number.isFinite(Number(h.monthlyAmount)) &&
    Number.isFinite(Number(h.units)) &&
    typeof h.startDate === "string"
  );
}

export function loadHoldings() {
  try {
    const parsed = JSON.parse(localStorage.getItem(KEY) || "[]");
    return Array.isArray(parsed) ? parsed.filter(isValid) : [];
  } catch {
    return [];
  }
}

export function saveHoldings(holdings) {
  try {
    localStorage.setItem(KEY, JSON.stringify(holdings));
  } catch {
    // Storage full or disabled.
  }
}

export function addHolding(holding) {
  const next = [...loadHoldings(), { ...holding, id: crypto.randomUUID() }];
  saveHoldings(next);
  return next;
}

export function removeHolding(id) {
  const next = loadHoldings().filter((h) => h.id !== id);
  saveHoldings(next);
  return next;
}
