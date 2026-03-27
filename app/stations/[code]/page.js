"use client";
import { useState, useEffect } from "react";
import { useParams, useRouter } from "next/navigation";
import { ArrowLeft, MapPin, Train, Clock, WifiOff, ChevronRight, AlertTriangle, CheckCircle } from "lucide-react";
import { getStationInfo, getLiveStationBoard } from "@/lib/api";
import { normalizeLiveBoard } from "@/lib/normalize";
import MapPlaceholder from "../../components/MapPlaceholder";

export default function StationPage() {
  const { code } = useParams();
  const router = useRouter();
  const [station, setStation] = useState(null);
  const [board, setBoard] = useState([]);
  const [loading, setLoading] = useState(true);
  const [boardLoading, setBoardLoading] = useState(true);
  const [error, setError] = useState(null);
  const [hours, setHours] = useState(4);

  useEffect(() => {
    getStationInfo(code)
      .then(setStation)
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, [code]);

  useEffect(() => {
    setBoardLoading(true);
    getLiveStationBoard(code, hours)
      .then((data) => setBoard(normalizeLiveBoard(data)))
      .catch(() => setBoard([]))
      .finally(() => setBoardLoading(false));
  }, [code, hours]);

  return (
    <div className="min-h-screen bg-[#f0f4f8]">
      <div className="bg-[#3b5bdb] sticky top-0 z-50">
        <div className="max-w-2xl mx-auto px-4 h-14 flex items-center gap-3">
          <button onClick={() => router.back()} className="text-white/80 hover:text-white"><ArrowLeft size={22} /></button>
          <h1 className="flex-1 text-center text-white font-bold text-base">
            {loading ? "Station Info" : station?.name || code}
          </h1>
          <div className="w-8" />
        </div>
      </div>

      <main className="max-w-2xl mx-auto px-4 py-5 pb-24">
        {loading && (
          <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-5 space-y-3">
            {[...Array(4)].map((_, i) => <div key={i} className="h-4 shimmer rounded" style={{ width: `${60 + i * 10}%` }} />)}
          </div>
        )}

        {error && (
          <div className="bg-red-50 border border-red-200 rounded-2xl p-4 flex items-center gap-3 mb-4">
            <WifiOff size={18} className="text-red-400 flex-shrink-0" />
            <div><div className="text-sm font-bold text-red-600">Could not load station</div><div className="text-xs text-red-400">{error}</div></div>
          </div>
        )}

        {station && (
          <>
            {/* Station info card */}
            <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-5 mb-4">
              <div className="flex items-center gap-4 mb-4">
                <div className="w-14 h-14 rounded-2xl bg-blue-50 flex items-center justify-center flex-shrink-0">
                  <MapPin size={26} className="text-[#3b5bdb]" strokeWidth={1.5} />
                </div>
                <div>
                  <div className="text-xl font-bold text-gray-900">{station.name}</div>
                  {station.nameHindi && <div className="text-sm text-gray-500 mt-0.5">{station.nameHindi}</div>}
                  <div className="text-xs font-bold text-[#3b5bdb] bg-blue-50 px-2 py-0.5 rounded-lg inline-block mt-1">{station.code}</div>
                </div>
              </div>
              {station.latitude && station.longitude && (
                <MapPlaceholder lat={station.latitude} lng={station.longitude} label={station.name} height="h-40" />
              )}
            </div>

            {/* Live board */}
            <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
              <div className="bg-[#3b5bdb] px-4 py-3 flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Train size={16} className="text-white" strokeWidth={1.8} />
                  <span className="text-white font-bold text-sm">Live Station Board</span>
                </div>
                <div className="flex gap-1">
                  {[2, 4, 8].map((h) => (
                    <button key={h} onClick={() => setHours(h)}
                      className={`text-[10px] font-bold px-2 py-1 rounded-lg transition-colors ${hours === h ? "bg-white text-[#3b5bdb]" : "text-blue-200 hover:bg-white/20"}`}>
                      {h}h
                    </button>
                  ))}
                </div>
              </div>

              {boardLoading && (
                <div className="p-4 space-y-2">
                  {[...Array(4)].map((_, i) => <div key={i} className="h-14 shimmer rounded-xl" />)}
                </div>
              )}

              {!boardLoading && board.length === 0 && (
                <div className="p-8 text-center text-sm text-gray-400">No trains in the next {hours} hours</div>
              )}

              <div className="divide-y divide-gray-100">
                {board.map((t, i) => (
                  <div key={i} className="px-4 py-3 flex items-center gap-3 hover:bg-blue-50 transition-colors cursor-pointer"
                    onClick={() => router.push(`/train/${t.number}`)}>
                    <div className="w-10 h-10 rounded-xl bg-blue-50 flex items-center justify-center flex-shrink-0">
                      <Train size={16} className="text-[#3b5bdb]" strokeWidth={1.8} />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="text-sm font-bold text-gray-800 truncate">{t.name}</div>
                      <div className="flex items-center gap-2 mt-0.5">
                        <span className="text-[10px] font-bold text-[#3b5bdb]">{t.number}</span>
                        <span className="text-[10px] text-gray-400">→ {t.destination}</span>
                        {t.platform !== "--" && <span className="text-[10px] text-gray-400">Pf {t.platform}</span>}
                      </div>
                    </div>
                    <div className="text-right flex-shrink-0">
                      <div className="text-sm font-bold text-[#3b5bdb]">{t.scheduledTime}</div>
                      {t.delay > 0 ? (
                        <div className="flex items-center gap-1 justify-end">
                          <AlertTriangle size={10} className="text-red-500" />
                          <span className="text-[10px] text-red-500 font-semibold">+{t.delay}m</span>
                        </div>
                      ) : (
                        <div className="flex items-center gap-1 justify-end">
                          <CheckCircle size={10} className="text-green-500" />
                          <span className="text-[10px] text-green-500 font-semibold">On time</span>
                        </div>
                      )}
                    </div>
                    <ChevronRight size={14} className="text-gray-300 flex-shrink-0" />
                  </div>
                ))}
              </div>
            </div>
          </>
        )}
      </main>
    </div>
  );
}
