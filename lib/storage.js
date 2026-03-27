// localStorage helpers for recent searches and favorites

const RECENT_KEY = "rr_recent_searches";
const FAVORITES_KEY = "rr_favorites";
const MAX_RECENT = 8;

export function getRecentSearches() {
  if (typeof window === "undefined") return [];
  try {
    return JSON.parse(localStorage.getItem(RECENT_KEY) || "[]");
  } catch {
    return [];
  }
}

export function addRecentSearch(item) {
  if (typeof window === "undefined") return;
  const existing = getRecentSearches().filter((r) => r.query !== item.query);
  const updated = [item, ...existing].slice(0, MAX_RECENT);
  localStorage.setItem(RECENT_KEY, JSON.stringify(updated));
}

export function clearRecentSearches() {
  if (typeof window === "undefined") return;
  localStorage.removeItem(RECENT_KEY);
}

export function getFavorites() {
  if (typeof window === "undefined") return [];
  try {
    return JSON.parse(localStorage.getItem(FAVORITES_KEY) || "[]");
  } catch {
    return [];
  }
}

export function addFavorite(train) {
  if (typeof window === "undefined") return;
  const existing = getFavorites();
  if (existing.find((f) => f.id === train.id)) return;
  localStorage.setItem(FAVORITES_KEY, JSON.stringify([...existing, train]));
}

export function removeFavorite(trainId) {
  if (typeof window === "undefined") return;
  const updated = getFavorites().filter((f) => f.id !== trainId);
  localStorage.setItem(FAVORITES_KEY, JSON.stringify(updated));
}

export function isFavorite(trainId) {
  return getFavorites().some((f) => f.id === trainId);
}
