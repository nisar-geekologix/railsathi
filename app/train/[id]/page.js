"use client";
import { useState, useEffect } from "react";
import { useParams, useRouter } from "next/navigation";
import { DetailSkeleton } from "../../components/LoaderSkeleton";
import EmptyState from "../../components/EmptyState";
import { ArrowLeft, Star, Radio, Train, Clock, AlertTriangle, WifiOff, TrendingUp, ChevronRight } from "lucide-react";
import { getTrainData } from "@/lib/api";
import { normalizeTrainData } from "@/lib/normalize";
import { isFavorite, addFavorite, removeFavorite } from "@/lib/storage";
import Link from "next/link";

export default function TrainDetailPage() {
  const { id } = useParams();
  const router = useRouter();
  const [train, setTrain] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [fav, setFav] = useState(false);

  useEffect(() => {
    setLoading(true);
    getTrainData(id, { dataType: "full" })
      .then((data) => {
        const normalized = normalizeTrainData(data);
        setTrain(normalized);
        setFav(isFavorite(id));
      })
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, [id]);

  function toggleFav() {
    if (fav) { removeFavorite(id); setFav(false); }
    else { addFavorite(train); setFav(true); }
  }

  if (loading) return (
    <div className="min-h-screen bg-[#f0f4f8]">
      <div className="bg-[#3b5bdb] h-14" />
      <DetailSkeleton />
    </div>
  );

  if (error || !train) return (
    <div className="min-h-screen bg-[#f0f4f8]">
      <div className="bg-[#3b5bdb] sticky top-0 z-50">
        <div className="max-w-2xl mx-auto px-4 h-14 flex items-center gap-3">
          <button onClick={() => router.back()} className="text-white/80 hover:text-white"><ArrowLeft size={22} /></button>
          <h1 className="flex-1 text-center text-white font-bold text-base">Train Details</h1>
          <div className="w-8" />
        </div>
      </div>
      <div className="max-w-2xl mx-auto px-4 py-8">
        <EmptyState icon={WifiOff} title="Could not load train"
          description={error || "Train not found. Check the train number and try again."} />
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-[#f0f4f8]">
      {/* Blue header */}
      <div className="bg-[#3b5bdb] sticky top-0 z-50">
        <div className="max-w-2xl mx-auto px-4 h-14 flex items-center gap-3">
          <button onClick={() => router.back()} className="text-white/80 hover:text-white"><ArrowLeft size={22} /></button>
          <h1 className="flex-1 text-center text-white font-bold text-base">Train Details</h1>
          <button onClick={toggleFav} className="text-white/80 hover:text-white">
            <Star size={20} fill={fav ? "white" : "none"} strokeWidth={2} />
          </button>
        </div>
      </div>

      <main className="max-w-2xl mx-auto px-4 py-4 pb-24">
        {/* Train info card */}
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-5 mb-3">
          {train.delayed && (
            <div className="flex items-center gap-2 bg-red-50 border border-red-100 rounded-xl px-3 py-2 mb-4">
              <AlertTriangle size={14} className="text-red-500" />
              <span className="text-xs font-semibold text-red-500">Running {train.delayMins} minutes late</span>
            </div>
          )}

          <div className="flex items-center gap-3 mb-4">
            <div className="w-12 h-12 rounded-2xl bg-blue-50 flex items-center justify-center">
              <Train size={22} className="text-[#3b5bdb]" strokeWidth={1.8} />
            </div>
            <div className="flex-1 min-w-0">
              <div className="text-xs font-bold text-[#3b5bdb]">{train.number}</div>
              <div className="text-base font-bold text-gray-900 leading-tight truncate">{train.name}</div>
              {train.nameHindi && <div className="text-xs text-gray-400 mt-0.5">{train.nameHindi}</div>}
              {train.typeDescription && (
                <div className="text-[10px] font-semibold bg-blue-50 text-[#3b5bdb] px-2 py-0.5 rounded-lg inline-block mt-1">
                  {train.typeDescription}
                </div>
              )}
            </div>
          </div>

          {/* Journey */}
          <div className="flex items-center gap-3">
            <div>
              <div className="text-2xl font-bold text-[#3b5bdb] tabular-nums">{train.departure}</div>
              <div className="text-xs font-bold text-gray-700 mt-0.5">{train.from}</div>
              <div className="text-[11px] text-gray-400 max-w-[80px] truncate">{train.fromName}</div>
            </div>
            <div className="flex-1 flex flex-col items-center gap-1">
              <div className="flex items-center gap-1 text-xs text-gray-400">
                <Clock size={11} /> {train.duration}
              </div>
              <div className="w-full flex items-center gap-1">
                <div className="w-2 h-2 rounded-full bg-[#3b5bdb]" />
                <div className="flex-1 flex gap-0.5">
                  {[...Array(8)].map((_, i) => <div key={i} className="flex-1 h-0.5 bg-[#3b5bdb] opacity-30 rounded-full" />)}
                </div>
                <Train size={14} className="text-[#3b5bdb]" strokeWidth={1.5} />
                <div className="flex-1 flex gap-0.5">
                  {[...Array(8)].map((_, i) => <div key={i} className="flex-1 h-0.5 bg-[#3b5bdb] opacity-30 rounded-full" />)}
                </div>
                <div className="w-2 h-2 rounded-full bg-[#3b5bdb]" />
              </div>
              <div className="text-[10px] text-gray-400">{train.distance}</div>
            </div>
            <div className="text-right">
              <div className="text-2xl font-bold text-[#3b5bdb] tabular-nums">{train.arrival}</div>
              <div className="text-xs font-bold text-gray-700 mt-0.5">{train.to}</div>
              <div className="text-[11px] text-gray-400 max-w-[80px] truncate ml-auto">{train.toName}</div>
            </div>
          </div>

          {/* Days */}
          <div className="mt-4 pt-4 border-t border-gray-100 flex gap-1.5">
            {["Mon","Tue","Wed","Thu","Fri","Sat","Sun"].map((d) => {
              const active = train.days.some((td) => td.startsWith(d.slice(0,3)));
              return (
                <span key={d} className={`text-[10px] font-bold flex-1 text-center py-1.5 rounded-xl ${active ? "bg-blue-100 text-[#3b5bdb]" : "bg-gray-100 text-gray-300"}`}>
                  {d[0]}
                </span>
              );
            })}
          </div>
        </div>

        {/* Quick links */}
        <div className="grid grid-cols-2 gap-3 mb-3">
          <Link href={`/trains/${train.number}/delay`}>
            <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-4 flex items-center gap-3 hover:border-blue-200 transition-colors">
              <div className="w-9 h-9 rounded-xl bg-orange-50 flex items-center justify-center">
                <TrendingUp size={17} className="text-orange-500" strokeWidth={1.8} />
              </div>
              <div>
                <div className="text-xs font-bold text-gray-800">Avg Delay</div>
                <div className="text-[10px] text-gray-400">Historical data</div>
              </div>
              <ChevronRight size={14} className="text-gray-300 ml-auto" />
            </div>
          </Link>
          <Link href={`/trains/${train.number}/instances`}>
            <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-4 flex items-center gap-3 hover:border-blue-200 transition-colors">
              <div className="w-9 h-9 rounded-xl bg-purple-50 flex items-center justify-center">
                <Clock size={17} className="text-purple-500" strokeWidth={1.8} />
              </div>
              <div>
                <div className="text-xs font-bold text-gray-800">Journeys</div>
                <div className="text-[10px] text-gray-400">Past & upcoming</div>
              </div>
              <ChevronRight size={14} className="text-gray-300 ml-auto" />
            </div>
          </Link>
        </div>

        {/* Route Timeline */}
        {train.route && train.route.length > 0 && (
          <div className="bg-white rounded-2xl shadow-sm border border-gray-100 mb-4 overflow-hidden">
            <div className="bg-[#3b5bdb] px-4 py-3">
              <div className="text-white font-bold text-sm text-center">{train.name} ({train.number})</div>
              <div className="flex justify-around mt-2">
                {["Distance","Arrival","Departure","Status"].map((h) => (
                  <span key={h} className="text-blue-200 text-[11px] font-semibold">{h}</span>
                ))}
              </div>
            </div>
            <div className="divide-y divide-gray-100">
              {train.route.map((stop, i) => {
                const isFirst = i === 0;
                const isLast = i === train.route.length - 1;
                return (
                  <div key={stop.code} className="px-4 py-3 flex items-center gap-3">
                    <div className="w-12 text-right flex-shrink-0">
                      <div className="text-[10px] font-bold text-gray-500">{stop.code}</div>
                      <div className="text-[10px] text-gray-400">{stop.distance}</div>
                    </div>
                    <div className="flex flex-col items-center gap-0.5 w-5 flex-shrink-0">
                      <div className={`w-3.5 h-3.5 rounded-full border-2 flex-shrink-0 ${isFirst || isLast ? "bg-[#3b5bdb] border-[#3b5bdb]" : "bg-white border-[#3b5bdb]"}`} />
                      {!isLast && <div className="w-0.5 h-5 bg-[#3b5bdb] opacity-30" />}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className={`text-sm font-bold ${isFirst || isLast ? "text-gray-900" : "text-gray-700"}`}>{stop.station}</div>
                      <div className="flex gap-3 mt-0.5 text-xs text-gray-400">
                        {stop.arrival !== "--" && <span>Arr: {stop.arrival}</span>}
                        {stop.departure !== "--" && <span>Dep: {stop.departure}</span>}
                        {stop.platform !== "--" && <span>Pf: {stop.platform}</span>}
                      </div>
                    </div>
                    <div className="text-xs text-green-500 font-semibold flex-shrink-0">on time</div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* Track Live CTA */}
        <button
          onClick={() => router.push(`/tracking?train=${train.number}`)}
          className="w-full bg-[#3b5bdb] hover:bg-[#3451c7] text-white font-bold py-4 rounded-2xl transition-colors shadow-lg shadow-blue-500/25 flex items-center justify-center gap-2.5 text-sm"
        >
          <Radio size={18} strokeWidth={2} />
          Check Train Live Status
        </button>
      </main>
    </div>
  );
}
