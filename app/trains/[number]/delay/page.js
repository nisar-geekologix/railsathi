"use client";
import { useState, useEffect } from "react";
import { useParams, useRouter } from "next/navigation";
import { ArrowLeft, TrendingUp, WifiOff, Clock } from "lucide-react";
import { getTrainAverageDelay } from "@/lib/api";
import { normalizeAverageDelay } from "@/lib/normalize";

export default function AverageDelayPage() {
  const { number } = useParams();
  const router = useRouter();
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    getTrainAverageDelay(number)
      .then((res) => setData(normalizeAverageDelay(res)))
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, [number]);

  const maxDelay = data.length ? Math.max(...data.map((s) => s.avgDelay), 1) : 1;

  function delayColor(mins) {
    if (mins <= 5) return "bg-green-500";
    if (mins <= 15) return "bg-yellow-400";
    if (mins <= 30) return "bg-orange-500";
    return "bg-red-500";
  }

  function delayLabel(mins) {
    if (mins <= 5) return { text: "On Time", cls: "text-green-600 bg-green-50" };
    if (mins <= 15) return { text: "Slight Delay", cls: "text-yellow-600 bg-yellow-50" };
    if (mins <= 30) return { text: "Moderate", cls: "text-orange-600 bg-orange-50" };
    return { text: "High Delay", cls: "text-red-600 bg-red-50" };
  }

  const avgOverall = data.length
    ? Math.round(data.reduce((s, d) => s + d.avgDelay, 0) / data.length)
    : 0;

  return (
    <div className="min-h-screen bg-[#f0f4f8]">
      <div className="bg-[#3b5bdb] sticky top-0 z-50">
        <div className="max-w-2xl mx-auto px-4 h-14 flex items-center gap-3">
          <button onClick={() => router.back()} className="text-white/80 hover:text-white"><ArrowLeft size={22} /></button>
          <h1 className="flex-1 text-center text-white font-bold text-base">Average Delay — {number}</h1>
          <div className="w-8" />
        </div>
      </div>

      <main className="max-w-2xl mx-auto px-4 py-5 pb-24">
        {loading && (
          <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-5 space-y-3">
            {[...Array(6)].map((_, i) => <div key={i} className="h-12 shimmer rounded-xl" />)}
          </div>
        )}

        {error && (
          <div className="bg-red-50 border border-red-200 rounded-2xl p-4 flex items-center gap-3">
            <WifiOff size={18} className="text-red-400 flex-shrink-0" />
            <div><div className="text-sm font-bold text-red-600">Could not load delay data</div><div className="text-xs text-red-400">{error}</div></div>
          </div>
        )}

        {!loading && !error && data.length > 0 && (
          <>
            {/* Summary card */}
            <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-5 mb-4">
              <div className="flex items-center gap-3 mb-4">
                <div className="w-12 h-12 rounded-2xl bg-orange-50 flex items-center justify-center">
                  <TrendingUp size={22} className="text-orange-500" strokeWidth={1.8} />
                </div>
                <div>
                  <div className="text-sm font-bold text-gray-800">Historical Delay Analysis</div>
                  <div className="text-xs text-gray-400">Train {number} · {data.length} stations</div>
                </div>
              </div>
              <div className="grid grid-cols-3 gap-3">
                <div className="bg-gray-50 rounded-xl p-3 text-center">
                  <div className="text-xl font-bold text-gray-800">{avgOverall}m</div>
                  <div className="text-[10px] text-gray-400 mt-0.5">Avg Delay</div>
                </div>
                <div className="bg-gray-50 rounded-xl p-3 text-center">
                  <div className="text-xl font-bold text-gray-800">{Math.max(...data.map((s) => s.avgDelay))}m</div>
                  <div className="text-[10px] text-gray-400 mt-0.5">Max Delay</div>
                </div>
                <div className="bg-gray-50 rounded-xl p-3 text-center">
                  <div className="text-xl font-bold text-gray-800">{data.filter((s) => s.avgDelay <= 5).length}</div>
                  <div className="text-[10px] text-gray-400 mt-0.5">On-Time Stops</div>
                </div>
              </div>
            </div>

            {/* Station delay list */}
            <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
              <div className="bg-[#3b5bdb] px-4 py-3">
                <div className="text-white font-bold text-sm">Delay by Station</div>
                <div className="text-blue-200 text-xs mt-0.5">Based on historical data</div>
              </div>
              <div className="divide-y divide-gray-100">
                {data.map((s, i) => {
                  const lbl = delayLabel(s.avgDelay);
                  const barWidth = Math.round((s.avgDelay / maxDelay) * 100);
                  return (
                    <div key={s.code || i} className="px-4 py-3">
                      <div className="flex items-center justify-between mb-1.5">
                        <div>
                          <div className="text-sm font-semibold text-gray-800">{s.name || s.code}</div>
                          {s.code && <div className="text-[10px] text-gray-400 font-mono">{s.code}</div>}
                        </div>
                        <div className="flex items-center gap-2">
                          <span className={`text-[10px] font-bold px-2 py-0.5 rounded-lg ${lbl.cls}`}>{lbl.text}</span>
                          <div className="flex items-center gap-1">
                            <Clock size={11} className="text-gray-400" />
                            <span className="text-sm font-bold text-gray-700">{s.avgDelay}m</span>
                          </div>
                        </div>
                      </div>
                      <div className="h-1.5 bg-gray-100 rounded-full overflow-hidden">
                        <div className={`h-full rounded-full ${delayColor(s.avgDelay)}`} style={{ width: `${barWidth}%` }} />
                      </div>
                      {s.samples > 0 && <div className="text-[10px] text-gray-400 mt-1">{s.samples} samples</div>}
                    </div>
                  );
                })}
              </div>
            </div>
          </>
        )}

        {!loading && !error && data.length === 0 && (
          <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-8 text-center">
            <TrendingUp size={32} className="text-gray-300 mx-auto mb-3" strokeWidth={1.5} />
            <div className="text-sm font-bold text-gray-500">No delay data available</div>
            <div className="text-xs text-gray-400 mt-1">Historical data not yet collected for this train</div>
          </div>
        )}
      </main>
    </div>
  );
}
