"use client";
import { useState, useEffect, Suspense } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import MapPlaceholder from "../components/MapPlaceholder";
import {
  ArrowLeft, Radio, Navigation, Clock, AlertTriangle,
  CheckCircle, Gauge, Map, List, WifiOff, RefreshCw,
  ChevronDown, ChevronUp, MapPin
} from "lucide-react";
import { getTrainData } from "@/lib/api";

/** Unix timestamp (seconds) → "HH:MM" IST */
function tsToTime(ts) {
  if (!ts) return null;
  return new Date(ts * 1000).toLocaleTimeString("en-IN", {
    hour: "2-digit", minute: "2-digit", hour12: false, timeZone: "Asia/Kolkata",
  });
}

/** Group consecutive stops with large sequence gaps into segments.
 *  A stop is "major" if it has actual timing data OR is first/last.
 *  Stops between two majors with no data are collapsed.
 */
function buildSegments(stops) {
  if (!stops.length) return [];

  const segments = [];
  let i = 0;

  while (i < stops.length) {
    const stop = stops[i];
    const isFirst = i === 0;
    const isLast = i === stops.length - 1;
    const hasTiming = stop.actualArrival != null || stop.actualDeparture != null ||
      stop.delayArrivalMinutes != null || stop.delayDepartureMinutes != null;
    const isMajor = isFirst || isLast || hasTiming;

    if (isMajor) {
      segments.push({ type: "stop", stop, index: i });
      i++;
    } else {
      // Collect consecutive minor stops
      const minors = [];
      while (
        i < stops.length &&
        !stops[i].actualArrival && !stops[i].actualDeparture &&
        stops[i].delayArrivalMinutes == null && stops[i].delayDepartureMinutes == null &&
        i !== stops.length - 1
      ) {
        minors.push({ stop: stops[i], index: i });
        i++;
      }
      if (minors.length > 0) {
        segments.push({ type: "collapsed", stops: minors });
      }
    }
  }
  return segments;
}

function DelayBadge({ mins }) {
  if (mins == null) return null;
  if (mins === 0) return (
    <span className="text-[10px] font-bold text-green-600 bg-green-50 border border-green-200 px-2 py-0.5 rounded-full">On time</span>
  );
  if (mins < 0) return (
    <span className="text-[10px] font-bold text-blue-600 bg-blue-50 border border-blue-200 px-2 py-0.5 rounded-full">{Math.abs(mins)}m early</span>
  );
  return (
    <span className="text-[10px] font-bold text-red-600 bg-red-50 border border-red-200 px-2 py-0.5 rounded-full">+{mins}m</span>
  );
}

function StopRow({ stop, index, isCurrent, isPassed, isFirst, isLast, isLastRow }) {
  const schedArr = tsToTime(stop.scheduledArrival);
  const schedDep = tsToTime(stop.scheduledDeparture);
  const actArr = tsToTime(stop.actualArrival);
  const actDep = tsToTime(stop.actualDeparture);
  const delay = stop.delayDepartureMinutes ?? stop.delayArrivalMinutes;

  return (
    <div className={`flex gap-3 px-4 py-3 ${isCurrent ? "bg-blue-50" : ""}`}>
      {/* Left: times */}
      <div className="w-16 flex-shrink-0 text-right">
        {schedArr && (
          <div className="text-[11px] text-gray-400 font-mono leading-tight">{schedArr}</div>
        )}
        {actArr && actArr !== schedArr && (
          <div className={`text-[11px] font-bold font-mono leading-tight ${(stop.delayArrivalMinutes ?? 0) > 0 ? "text-red-500" : "text-green-500"}`}>
            {actArr}
          </div>
        )}
        {schedDep && schedDep !== schedArr && (
          <div className="text-[11px] text-gray-400 font-mono leading-tight mt-0.5">{schedDep}</div>
        )}
        {actDep && actDep !== schedDep && (
          <div className={`text-[11px] font-bold font-mono leading-tight ${(stop.delayDepartureMinutes ?? 0) > 0 ? "text-red-500" : "text-green-500"}`}>
            {actDep}
          </div>
        )}
      </div>

      {/* Center: timeline dot */}
      <div className="flex flex-col items-center flex-shrink-0 w-5">
        <div className={`w-3.5 h-3.5 rounded-full border-2 flex-shrink-0 z-10 ${
          isCurrent
            ? "bg-[#3b5bdb] border-[#3b5bdb] ring-3 ring-blue-200"
            : isFirst || isLast
            ? "bg-[#3b5bdb] border-[#3b5bdb]"
            : isPassed
            ? "bg-gray-300 border-gray-300"
            : "bg-white border-gray-300"
        }`} />
        {!isLastRow && (
          <div className={`w-0.5 flex-1 min-h-[20px] ${isPassed ? "bg-gray-200" : "bg-[#3b5bdb]/20"}`} />
        )}
      </div>

      {/* Right: station info */}
      <div className="flex-1 min-w-0 pb-1">
        <div className="flex items-start justify-between gap-2">
          <div className="min-w-0">
            <div className={`text-sm font-bold leading-tight ${
              isCurrent ? "text-[#3b5bdb]" : isPassed ? "text-gray-400" : "text-gray-800"
            }`}>
              {stop.stationName || stop.stationCode}
              {isCurrent && (
                <span className="ml-1.5 text-[10px] font-bold text-white bg-[#3b5bdb] px-1.5 py-0.5 rounded-full">● Live</span>
              )}
            </div>
            <div className="flex items-center gap-1.5 mt-0.5 flex-wrap">
              <span className="text-[10px] text-gray-400 font-mono bg-gray-100 px-1.5 py-0.5 rounded">{stop.stationCode}</span>
              {stop.platform && stop.platform !== "--" && (
                <span className="text-[10px] text-gray-500 bg-gray-100 px-1.5 py-0.5 rounded">Pf: {stop.platform}</span>
              )}
            </div>
          </div>
          <div className="flex-shrink-0">
            <DelayBadge mins={delay} />
          </div>
        </div>
      </div>
    </div>
  );
}

function CollapsedRow({ stops, isLastRow }) {
  const [expanded, setExpanded] = useState(false);

  return (
    <div>
      {/* Collapsed toggle button */}
      {!expanded && (
        <div className="flex gap-3 px-4 py-2">
          <div className="w-16 flex-shrink-0" />
          <div className="flex flex-col items-center flex-shrink-0 w-5">
            <div className="w-0.5 flex-1 bg-[#3b5bdb]/20 min-h-[8px]" />
          </div>
          <div className="flex-1">
            <button
              onClick={() => setExpanded(true)}
              className="flex items-center gap-2 text-xs font-semibold text-[#3b5bdb] bg-blue-50 border border-blue-200 rounded-full px-3 py-1.5 hover:bg-blue-100 transition-colors"
            >
              <MapPin size={11} />
              {stops.length} intermediate station{stops.length > 1 ? "s" : ""}
              <ChevronDown size={12} />
            </button>
          </div>
        </div>
      )}

      {/* Expanded minor stops */}
      {expanded && (
        <div className="bg-gray-50 border-y border-gray-100">
          {stops.map(({ stop, index }, i) => (
            <div key={stop.stationCode + index} className="flex gap-3 px-4 py-2">
              <div className="w-16 flex-shrink-0 text-right">
                {tsToTime(stop.scheduledArrival) && (
                  <div className="text-[10px] text-gray-400 font-mono">{tsToTime(stop.scheduledArrival)}</div>
                )}
              </div>
              <div className="flex flex-col items-center flex-shrink-0 w-5">
                <div className="w-2.5 h-2.5 rounded-full border-2 border-gray-300 bg-white flex-shrink-0" />
                {i < stops.length - 1 && <div className="w-0.5 flex-1 bg-gray-200 min-h-[16px]" />}
              </div>
              <div className="flex-1 py-0.5">
                <div className="text-xs font-semibold text-gray-500">{stop.stationName || stop.stationCode}</div>
                <div className="text-[10px] text-gray-400 font-mono">{stop.stationCode}</div>
              </div>
            </div>
          ))}
          {/* Collapse button */}
          <div className="flex gap-3 px-4 py-2">
            <div className="w-16 flex-shrink-0" />
            <div className="w-5 flex-shrink-0" />
            <button
              onClick={() => setExpanded(false)}
              className="flex items-center gap-1.5 text-xs font-semibold text-gray-500 hover:text-gray-700 transition-colors"
            >
              <ChevronUp size={12} /> Collapse
            </button>
          </div>
        </div>
      )}

      {/* Continue the line after collapsed section */}
      {!expanded && !isLastRow && (
        <div className="flex gap-3 px-4">
          <div className="w-16 flex-shrink-0" />
          <div className="flex flex-col items-center w-5">
            <div className="w-0.5 h-2 bg-[#3b5bdb]/20" />
          </div>
        </div>
      )}
    </div>
  );
}

function TrackingContent() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const trainId = searchParams.get("train") || "";
  const [raw, setRaw] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [view, setView] = useState("list");
  const [input, setInput] = useState(trainId);

  function fetchLive(id) {
    setLoading(true);
    setError(null);
    const today = new Date().toISOString().split("T")[0];
    getTrainData(id, { dataType: "live", journeyDate: today })
      .then((data) => setRaw(data))
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }

  useEffect(() => { if (trainId) fetchLive(trainId); }, [trainId]);

  function handleTrack(e) {
    e.preventDefault();
    if (input.trim()) router.push(`/tracking?train=${input.trim()}`);
  }

  const currentLoc = raw?.currentLocation || null;
  const liveRoute = raw?.route || [];
  const overallDelay = raw?.overallDelayMinutes;
  const lastUpdated = raw?.lastUpdatedAt
    ? new Date(raw.lastUpdatedAt).toLocaleTimeString("en-IN", {
        hour: "2-digit", minute: "2-digit", hour12: false, timeZone: "Asia/Kolkata",
      })
    : "--";

  const currentIdx = currentLoc
    ? liveRoute.findIndex((s) => s.stationCode === currentLoc.stationCode)
    : -1;

  const segments = buildSegments(liveRoute);
  const totalStops = liveRoute.length;
  const pct = totalStops > 0 && currentIdx >= 0
    ? Math.round((currentIdx / (totalStops - 1)) * 100)
    : 0;

  // Flatten index tracker for isPassed logic
  const passedCodes = new Set(
    liveRoute.slice(0, currentIdx + 1).map((s) => s.stationCode)
  );

  return (
    <div className="min-h-screen bg-[#f0f4f8]">
      {/* Header */}
      <div className="bg-[#3b5bdb] sticky top-0 z-50">
        <div className="max-w-2xl mx-auto px-4 h-14 flex items-center gap-3">
          <button onClick={() => router.back()} className="text-white/80 hover:text-white">
            <ArrowLeft size={22} />
          </button>
          <h1 className="flex-1 text-center text-white font-bold text-base">Train Live Status</h1>
          {trainId && (
            <button onClick={() => fetchLive(trainId)} disabled={loading}
              className="text-white/80 hover:text-white disabled:opacity-40">
              <RefreshCw size={18} className={loading ? "animate-spin" : ""} />
            </button>
          )}
        </div>
      </div>

      <main className="max-w-2xl mx-auto px-4 py-5 pb-24">
        {/* Search */}
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-4 mb-4">
          <form onSubmit={handleTrack} className="flex gap-3">
            <div className="flex-1 flex items-center gap-2 border-b-2 border-gray-200 focus-within:border-[#3b5bdb] pb-2 transition-colors">
              <Radio size={16} className="text-gray-400 flex-shrink-0" strokeWidth={1.8} />
              <input type="text" value={input} onChange={(e) => setInput(e.target.value)}
                placeholder="Enter train number (e.g. 12951)"
                className="flex-1 outline-none text-sm font-semibold text-gray-800 placeholder:text-gray-400 bg-transparent" />
            </div>
            <button type="submit"
              className="bg-[#3b5bdb] hover:bg-[#3451c7] text-white font-bold px-4 py-2 rounded-xl transition-colors text-sm">
              Track
            </button>
          </form>
        </div>

        {/* Empty */}
        {!trainId && !loading && (
          <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-8 flex flex-col items-center gap-3 text-center">
            <div className="w-14 h-14 rounded-2xl bg-blue-50 flex items-center justify-center">
              <Navigation size={26} className="text-[#3b5bdb]" strokeWidth={1.5} />
            </div>
            <div className="text-sm font-bold text-gray-700">Enter a train number to track</div>
            <div className="text-xs text-gray-400">Real-time location with collapsed intermediate stops</div>
          </div>
        )}

        {/* Loading */}
        {loading && (
          <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-5 space-y-3">
            {[...Array(5)].map((_, i) => <div key={i} className="h-4 shimmer rounded" style={{ width: `${55 + i * 9}%` }} />)}
          </div>
        )}

        {/* Error */}
        {error && !loading && (
          <div className="bg-red-50 border border-red-200 rounded-2xl p-4 flex items-center gap-3">
            <WifiOff size={18} className="text-red-400 flex-shrink-0" />
            <div>
              <div className="text-sm font-bold text-red-600">Could not fetch live status</div>
              <div className="text-xs text-red-400 mt-0.5">{error}</div>
            </div>
          </div>
        )}

        {/* Live data */}
        {raw && !loading && !error && (
          <div className="flex flex-col gap-3 slide-up">
            {/* Status card */}
            <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
              <div className="bg-[#3b5bdb] px-4 py-3 flex items-center justify-between">
                <div>
                  <div className="text-white font-bold">{raw.trainNumber}</div>
                  <div className="text-blue-200 text-xs">{raw.journeyDate} · {raw.dataSource}</div>
                </div>
                {overallDelay != null ? (
                  overallDelay > 0 ? (
                    <div className="flex items-center gap-1.5 bg-red-500 rounded-xl px-2.5 py-1">
                      <AlertTriangle size={12} className="text-white" />
                      <span className="text-white text-xs font-bold">+{overallDelay}m Late</span>
                    </div>
                  ) : (
                    <div className="flex items-center gap-1.5 bg-green-500 rounded-xl px-2.5 py-1">
                      <CheckCircle size={12} className="text-white" />
                      <span className="text-white text-xs font-bold">On Time</span>
                    </div>
                  )
                ) : (
                  <div className="flex items-center gap-1.5 bg-white/20 rounded-xl px-2.5 py-1">
                    <span className="text-white text-xs font-bold">Live</span>
                  </div>
                )}
              </div>

              {/* Current position banner */}
              {currentLoc && (
                <div className="px-4 py-2.5 bg-blue-50 border-b border-blue-100 flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <span className="w-2 h-2 rounded-full bg-green-500 pulse-dot flex-shrink-0" />
                    <span className="text-xs font-bold text-[#3b5bdb]">
                      {currentLoc.status === "AT_STATION"
                        ? `At ${currentLoc.stationCode}`
                        : `Near ${currentLoc.stationCode}`}
                    </span>
                    {currentLoc.distanceFromOriginKm != null && (
                      <span className="text-xs text-gray-400">· {Math.round(currentLoc.distanceFromOriginKm)} km</span>
                    )}
                  </div>
                  <span className="text-[10px] text-gray-400">Updated {lastUpdated}</span>
                </div>
              )}

              {/* Stats */}
              <div className="grid grid-cols-3 divide-x divide-gray-100 border-b border-gray-100">
                <div className="p-3 text-center">
                  <div className="text-sm font-bold text-gray-800">{currentLoc?.stationCode || "--"}</div>
                  <div className="text-[10px] text-gray-400 mt-0.5">Current</div>
                </div>
                <div className="p-3 text-center">
                  <div className="text-sm font-bold text-gray-800">
                    {liveRoute[currentIdx + 1]?.stationCode || "--"}
                  </div>
                  <div className="text-[10px] text-gray-400 mt-0.5">Next Stop</div>
                </div>
                <div className="p-3 text-center">
                  <div className="text-sm font-bold text-gray-800">{totalStops}</div>
                  <div className="text-[10px] text-gray-400 mt-0.5">Total Stops</div>
                </div>
              </div>

              {/* Progress */}
              <div className="px-4 py-3">
                <div className="flex justify-between text-[10px] text-gray-400 mb-1.5">
                  <span>{liveRoute[0]?.stationCode}</span>
                  <span className="font-semibold text-[#3b5bdb]">{pct}% completed</span>
                  <span>{liveRoute[liveRoute.length - 1]?.stationCode}</span>
                </div>
                <div className="h-2 bg-gray-100 rounded-full overflow-hidden">
                  <div className="h-full bg-[#3b5bdb] rounded-full transition-all duration-500" style={{ width: `${pct}%` }} />
                </div>
              </div>
            </div>

            {/* View toggle */}
            <div className="flex bg-white border border-gray-200 rounded-xl p-1 gap-1 shadow-sm">
              {[{ id: "list", Icon: List, label: "Route List" }, { id: "map", Icon: Map, label: "Map View" }].map(({ id, Icon, label }) => (
                <button key={id} onClick={() => setView(id)}
                  className={`flex-1 flex items-center justify-center gap-2 py-2.5 rounded-lg text-sm font-bold transition-all ${view === id ? "bg-[#3b5bdb] text-white shadow-sm" : "text-gray-400 hover:text-gray-600"}`}>
                  <Icon size={15} strokeWidth={1.8} /> {label}
                </button>
              ))}
            </div>

            {/* Map view */}
            {view === "map" && (
              <MapPlaceholder
                lat={currentLoc?.latitude}
                lng={currentLoc?.longitude}
                label={`Train ${raw.trainNumber} · ${currentLoc?.stationCode || "En route"}`}
                height="h-64"
              />
            )}

            {/* Route list with collapsed intermediate stops */}
            {view === "list" && segments.length > 0 && (
              <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
                {segments.map((seg, si) => {
                  const isLastSeg = si === segments.length - 1;

                  if (seg.type === "collapsed") {
                    return (
                      <CollapsedRow
                        key={`collapsed-${si}`}
                        stops={seg.stops}
                        isLastRow={isLastSeg}
                      />
                    );
                  }

                  const { stop, index } = seg;
                  const isCurrent = stop.stationCode === currentLoc?.stationCode;
                  const isPassed = passedCodes.has(stop.stationCode) && !isCurrent;
                  const isFirst = index === 0;
                  const isLast = index === liveRoute.length - 1;

                  return (
                    <StopRow
                      key={stop.stationCode + index}
                      stop={stop}
                      index={index}
                      isCurrent={isCurrent}
                      isPassed={isPassed}
                      isFirst={isFirst}
                      isLast={isLast}
                      isLastRow={isLastSeg}
                    />
                  );
                })}
              </div>
            )}
          </div>
        )}
      </main>
    </div>
  );
}

export default function TrackingPage() {
  return (
    <Suspense fallback={<div className="h-32 shimmer rounded-2xl m-4" />}>
      <TrackingContent />
    </Suspense>
  );
}
