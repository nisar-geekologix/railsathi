// RailSathi API — https://api.railradar.in
const BASE = process.env.NEXT_PUBLIC_API_BASE_URL || "https://api.railradar.in/api/v1";
const API_KEY = process.env.NEXT_PUBLIC_API_KEY || "rr_prod_3cf4ebe1abdf49338c02f37a11f135d6";

async function apiFetch(path) {
  // Append apiKey to every request
  const separator = path.includes("?") ? "&" : "?";
  const url = `${BASE}${path}${separator}apiKey=${API_KEY}`;

  const res = await fetch(url, {
    headers: { "Content-Type": "application/json" },
  });

  const json = await res.json().catch(() => ({}));

  if (!res.ok) {
    throw new Error(json?.error?.message || `API error ${res.status}`);
  }

  // API wraps responses in { success: true, data: ... }
  return json?.data !== undefined ? json.data : json;
}

// ─── Search ───────────────────────────────────────────────
export function searchTrains(query) {
  return apiFetch(`/search/trains?query=${encodeURIComponent(query)}`);
}

export function searchStations(query) {
  return apiFetch(`/search/stations?query=${encodeURIComponent(query)}`);
}

// ─── Stations ─────────────────────────────────────────────
export function getAllStationKVs() {
  return apiFetch("/stations/all-kvs");
}

export function getStationInfo(stationCode) {
  return apiFetch(`/stations/${stationCode}/info`);
}

export function getLiveStationBoard(stationCode, hours = 4, toStationCode = "") {
  const params = new URLSearchParams({ hours });
  if (toStationCode) params.set("toStationCode", toStationCode);
  return apiFetch(`/stations/${stationCode}/live?${params}`);
}

// ─── Trains ───────────────────────────────────────────────
export function getAllTrainKVs() {
  return apiFetch("/trains/all-kvs");
}

export function getTrainsBetween(from, to) {
  return apiFetch(`/trains/between?from=${encodeURIComponent(from)}&to=${encodeURIComponent(to)}`);
}

export function getTrainList({ page = 1, limit = 20, type = "", zone = "", search = "" } = {}) {
  const params = new URLSearchParams({ page, limit });
  if (type) params.set("type", type);
  if (zone) params.set("zone", zone);
  if (search) params.set("search", search);
  return apiFetch(`/trains/list?${params}`);
}

export function getLiveTrainMap() {
  return apiFetch("/trains/live-map");
}

// Primary endpoint — full, static, or live
export function getTrainData(trainNumber, { journeyDate = "", dataType = "full" } = {}) {
  const params = new URLSearchParams({ dataType });
  if (journeyDate) params.set("journeyDate", journeyDate);
  return apiFetch(`/trains/${trainNumber}?${params}`);
}

export function getTrainAverageDelay(trainNumber) {
  return apiFetch(`/trains/${trainNumber}/average-delay`);
}

export function getTrainInstances(trainNumber) {
  return apiFetch(`/trains/${trainNumber}/instances`);
}

export function getTrainSchedule(trainNumber, journeyDate) {
  return apiFetch(`/trains/${trainNumber}/schedule?journeyDate=${journeyDate}`);
}
