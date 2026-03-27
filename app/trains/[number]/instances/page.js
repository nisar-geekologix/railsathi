"use client";
import { useState, useEffect } from "react";
import { useParams, useRouter } from "next/navigation";
import { ArrowLeft, Calendar, WifiOff, Radio, CheckCircle, Clock, ChevronRight } from "lucide-react";
import { getTrainInstances } from "@/lib/api";

const statusConfig = {
  RUNNING: { label: "Running", cls: "bg-green-50 text-green-600 border-green-200", Icon: Radio },
  UPCOMING: { label: "Upcoming", cls: "bg-blue-50 text-[#3b5bdb] border-blue-200", Icon: Clock },
  ARRIVED: { label: "Arrived", cls: "bg-gray-50 text-gray-500 border-gray-200", Icon: CheckCircle },
  UNKNOWN: { label: "Unknown", cls: "bg-gray-50 text-gray-400 border-gray-200", Icon: Clock },
};

export default function TrainInstancesPage() {
  const { number } = useParams();
  const router = useRouter();
  const [instances, setInstances] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    getTrainInstances(number)
      .then((data) => {
        const list = data?.instances || data?.journeys || (Array.isArray(data) ? data : []);
        setInstances(list);
      })
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, [number]);

  function formatDate(dateStr) {
    if (!dateStr) return "--";
    try {
      return new Date(dateStr).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" });
    } catch { return dateStr; }
  }

  function formatTime(ts) {
    if (!ts) return "--";
    try {
      return new Date(ts).toLocaleTimeString("en-IN", { hour: "2-digit", minute: "2-digit" });
    } catch { return "--"; }
  }

  return (
    <div className="min-h-screen bg-[#f0f4f8]">
      <div className="bg-[#3b5bdb] sticky top-0 z-50">
        <div className="max-w-2xl mx-auto px-4 h-14 flex items-center gap-3">
          <button onClick={() => router.back()} className="text-white/80 hover:text-white"><ArrowLeft size={22} /></button>
          <h1 className="flex-1 text-center text-white font-bold text-base">Journey Instances — {number}</h1>
          <div className="w-8" />
        </div>
      </div>

      <main className="max-w-2xl mx-auto px-4 py-5 pb-24">
        {loading && (
          <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-5 space-y-3">
            {[...Array(5)].map((_, i) => <div key={i} className="h-16 shimmer rounded-xl" />)}
          </div>
        )}

        {error && (
          <div className="bg-red-50 border border-red-200 rounded-2xl p-4 flex items-center gap-3">
            <WifiOff size={18} className="text-red-400 flex-shrink-0" />
            <div><div className="text-sm font-bold text-red-600">Could not load instances</div><div className="text-xs text-red-400">{error}</div></div>
          </div>
        )}

        {!loading && !error && instances.length === 0 && (
          <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-8 text-center">
            <Calendar size={32} className="text-gray-300 mx-auto mb-3" strokeWidth={1.5} />
            <div className="text-sm font-bold text-gray-500">No journey instances found</div>
          </div>
        )}

        {!loading && !error && instances.length > 0 && (
          <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
            <div className="bg-[#3b5bdb] px-4 py-3">
              <div className="text-white font-bold text-sm">Past & Upcoming Journeys</div>
              <div className="text-blue-200 text-xs mt-0.5">{instances.length} instances found</div>
            </div>
            <div className="divide-y divide-gray-100">
              {instances.map((inst, i) => {
                const status = inst.status || "UNKNOWN";
                const cfg = statusConfig[status] || statusConfig.UNKNOWN;
                const StatusIcon = cfg.Icon;
                const date = formatDate(inst.startDate || inst.journeyDate);
                const depTime = formatTime(inst.departureTimestamp || inst.startTime);
                const summary = inst.positionSummary || inst.position?.summary || "";

                return (
                  <div key={i} className="px-4 py-3.5 flex items-center gap-3 hover:bg-blue-50 transition-colors cursor-pointer"
                    onClick={() => router.push(`/tracking?train=${number}`)}>
                    <div className={`w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0 border ${cfg.cls}`}>
                      <StatusIcon size={16} strokeWidth={1.8} />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2">
                        <span className="text-sm font-bold text-gray-800">{date}</span>
                        <span className={`text-[10px] font-bold px-2 py-0.5 rounded-lg border ${cfg.cls}`}>{cfg.label}</span>
                      </div>
                      <div className="text-xs text-gray-400 mt-0.5">
                        {depTime !== "--" && <span>Dep: {depTime}</span>}
                        {summary && <span className="ml-2">{summary}</span>}
                      </div>
                    </div>
                    {status === "RUNNING" && <ChevronRight size={14} className="text-gray-300 flex-shrink-0" />}
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
