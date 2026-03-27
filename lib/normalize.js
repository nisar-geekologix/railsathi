// Normalize raw API responses into the shape our UI components expect

/** Unix timestamp (seconds) → "HH:MM" IST */
function tsToTime(ts) {
  if (!ts) return "--";
  try {
    return new Date(ts * 1000).toLocaleTimeString("en-IN", {
      hour: "2-digit", minute: "2-digit", hour12: false,
      timeZone: "Asia/Kolkata",
    });
  } catch { return "--"; }
}

/** Minutes-from-midnight → "HH:MM" */
function minsToTime(mins) {
  if (mins == null) return "--";
  const h = Math.floor(mins / 60) % 24;
  const m = mins % 60;
  return `${String(h).padStart(2, "0")}:${String(m).padStart(2, "0")}`;
}

/** Running-days bitmask "1111100" → ["Mon","Tue",...] */
function parseDays(runDays) {
  const names = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
  if (!runDays) return names;
  return names.filter((_, i) => runDays[i] === "1");
}

// ─── Search results ───────────────────────────────────────
export function normalizeSearchResult(t) {
  return {
    id: t.trainNumber,
    number: t.trainNumber,
    name: t.trainName,
    from: t.sourceStationCode || "--",
    fromName: t.sourceStationCode || "--",
    to: t.destinationStationCode || "--",
    toName: t.destinationStationCode || "--",
    departure: "--",
    arrival: "--",
    duration: "--",
    days: ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"],
    classes: [],
    distance: "--",
    delayed: false,
  };
}

// ─── Full train data from /trains/{number} ────────────────
export function normalizeTrainData(data) {
  if (!data) return null;

  // Static info lives in data.trainInfo or data directly
  const info = data.trainInfo || data;
  const staticRoute = data.route || [];

  // Live data — two possible shapes:
  // Shape A (dataType=full): data.liveStatus
  // Shape B (dataType=live): data itself has currentLocation + route
  const live = data.liveStatus || (data.currentLocation ? data : null);

  // Build route from static schedule
  const src = staticRoute[0];
  const dst = staticRoute[staticRoute.length - 1];

  // Duration from first departure to last arrival
  let duration = "--";
  if (src && dst) {
    const depMins = src.departureMinutes ?? src.schedule?.departure ?? 0;
    const arrMins = (dst.arrivalMinutes ?? dst.schedule?.arrival ?? 0) + ((dst.day || dst.journeyDay || 1) - 1) * 1440;
    const totalMins = arrMins - depMins;
    if (totalMins > 0) {
      duration = `${Math.floor(totalMins / 60)}h ${totalMins % 60}m`;
    }
  }

  const delay = live?.overallDelayMinutes ?? live?.delayMinutes ?? 0;

  return {
    id: info.number || data.trainNumber,
    number: info.number || data.trainNumber,
    name: info.name || data.trainName || "--",
    nameHindi: info.nameHindi,
    type: info.type,
    typeDescription: info.typeDescription,
    from: info.source?.code || src?.stationCode || "--",
    fromName: info.source?.name || src?.stationName || src?.stationCode || "--",
    to: info.destination?.code || dst?.stationCode || "--",
    toName: info.destination?.name || dst?.stationName || dst?.stationCode || "--",
    departure: src ? minsToTime(src.departureMinutes ?? src.schedule?.departure) : "--",
    arrival: dst ? minsToTime(dst.arrivalMinutes ?? dst.schedule?.arrival) : "--",
    duration,
    days: parseDays(src?.runDays),
    classes: data.classes || [],
    distance: dst?.distanceFromSourceKm != null ? `${Math.round(dst.distanceFromSourceKm)} km` : "--",
    delayed: delay > 0,
    delayMins: delay,
    live,
    route: normalizeStaticRoute(staticRoute),
    liveRoute: live?.route ? normalizeLiveRoute(live.route) : [],
    currentLocation: live?.currentLocation || null,
  };
}

/** Normalize static schedule stops */
export function normalizeStaticRoute(stops = []) {
  return stops.map((s) => ({
    code: s.stationCode || s.station?.code,
    station: s.stationName || s.station?.name || s.stationCode,
    arrival: minsToTime(s.arrivalMinutes ?? s.schedule?.arrival),
    departure: minsToTime(s.departureMinutes ?? s.schedule?.departure),
    day: s.day || s.journeyDay || 1,
    distance: s.distanceFromSourceKm != null ? `${Math.round(s.distanceFromSourceKm)} km` : "--",
    halt: s.haltDurationMinutes != null ? `${s.haltDurationMinutes} min` : "--",
    platform: s.platform || "--",
    sequence: s.sequence ?? 0,
  }));
}

/** Normalize live route stops (timestamps) */
export function normalizeLiveRoute(stops = []) {
  return stops.map((s) => ({
    code: s.stationCode,
    sequence: s.sequence,
    scheduledArrival: tsToTime(s.scheduledArrival),
    scheduledDeparture: tsToTime(s.scheduledDeparture),
    actualArrival: tsToTime(s.actualArrival),
    actualDeparture: tsToTime(s.actualDeparture),
    delayArrival: s.delayArrivalMinutes ?? null,
    delayDeparture: s.delayDepartureMinutes ?? null,
    platform: s.platform || "--",
    isPassed: s.actualDeparture != null || s.actualArrival != null,
  }));
}

// ─── Trains between stations ──────────────────────────────
export function normalizeTrainsBetween(data) {
  const trains = data?.trains || data?.data || (Array.isArray(data) ? data : []);
  return trains.map((t) => ({
    id: t.trainNumber || t.number,
    number: t.trainNumber || t.number,
    name: t.trainName || t.name || "--",
    from: t.fromStation?.code || t.sourceStationCode || "--",
    fromName: t.fromStation?.name || t.sourceStationCode || "--",
    to: t.toStation?.code || t.destinationStationCode || "--",
    toName: t.toStation?.name || t.destinationStationCode || "--",
    departure: t.departureTime || minsToTime(t.departureMinutes) || "--",
    arrival: t.arrivalTime || minsToTime(t.arrivalMinutes) || "--",
    duration: t.duration || "--",
    days: parseDays(t.runDays),
    classes: t.classes || [],
    distance: t.distance ? `${Math.round(t.distance)} km` : "--",
    delayed: (t.delayMinutes || 0) > 0,
    delayMins: t.delayMinutes || 0,
  }));
}

// ─── Live station board ───────────────────────────────────
export function normalizeLiveBoard(data) {
  const trains = data?.trains || data?.departures || data?.arrivals || (Array.isArray(data) ? data : []);
  return trains.map((t) => ({
    number: t.trainNumber,
    name: t.trainName || "--",
    platform: t.platform || "--",
    scheduledTime: tsToTime(t.scheduledDeparture || t.scheduledArrival) || t.scheduledTime || "--",
    expectedTime: tsToTime(t.actualDeparture || t.actualArrival) || t.expectedTime || "--",
    delay: t.delayDepartureMinutes ?? t.delayArrivalMinutes ?? t.delayMinutes ?? 0,
    status: t.status || "Scheduled",
    destination: t.destinationStation?.name || t.destinationStationCode || "--",
    type: t.type || "EXP",
  }));
}

// ─── Average delay ────────────────────────────────────────
export function normalizeAverageDelay(data) {
  const stations = data?.stations || data?.delays || (Array.isArray(data) ? data : []);
  return stations.map((s) => ({
    code: s.stationCode,
    name: s.stationName || s.stationCode,
    avgDelay: Math.round(s.averageDelayMinutes ?? s.avgDelay ?? 0),
    samples: s.sampleCount || s.samples || 0,
  }));
}
