"use client";
import { useState, useEffect, useRef } from "react";
import { useRouter } from "next/navigation";
import { ArrowLeft, Search, SlidersHorizontal, Train, ChevronRight, WifiOff } from "lucide-react";
import { getTrainList } from "@/lib/api";

const ZONES = ["NR","SR","WR","ER","CR","SCR","NWR","ECR","NCR","NFR","SWR","ECoR","NER","SECR","WCR","SER"];
const TYPES = ["Rajdhani","Shatabdi","Duronto","Express","Mail","Passenger","MEMU","DEMU","Superfast"];

export default function TrainsListPage() {
  const router = useRouter();
  const [trains, setTrains] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [page, setPage] = useState(1);
  const [total, setTotal] = useState(0);
  const [search, setSearch] = useState("");
  const [zone, setZone] = useState("");
  const [type, setType] = useState("");
  const [showFilters, setShowFilters] = useState(false);
  const debounce = useRef(null);

  function fetchTrains(p = 1, s = search, z = zone, t = type, append = false) {
    setLoading(true);
    setError(null);
    getTrainList({ page: p, limit: 20, search: s, zone: z, type: t })
      .then((data) => {
        const list = data?.trains || data?.data || (Array.isArray(data) ? data : []);
        setTotal(data?.total || list.length);
        setTrains((prev) => append ? [...prev, ...list] : list);
        setPage(p);
      })
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }

  useEffect(() => { fetchTrains(1); }, []);

  function handleSearch(val) {
    setSearch(val);
    clearTimeout(debounce.current);
    debounce.current = setTimeout(() => fetchTrains(1, val, zone, type), 400);
  }

  function handleZone(z) {
    const newZone = zone === z ? "" : z;
    setZone(newZone);
    fetchTrains(1, search, newZone, type);
  }

  function handleType(t) {
    const newType = type === t ? "" : t;
    setType(newType);
    fetchTrains(1, search, zone, newType);
  }

  function loadMore() {
    fetchTrains(page + 1, search, zone, type, true);
  }

  return (
    <div className="min-h-screen bg-[#f0f4f8]">
      <div className="bg-[#3b5bdb] sticky top-0 z-50">
        <div className="max-w-2xl mx-auto px-4 h-14 flex items-center gap-3">
          <button onClick={() => router.back()} className="text-white/80 hover:text-white"><ArrowLeft size={22} /></button>
          <h1 className="flex-1 text-center text-white font-bold text-base">All Trains</h1>
          <button onClick={() => setShowFilters(!showFilters)} className={`text-white/80 hover:text-white ${showFilters ? "text-white" : ""}`}>
            <SlidersHorizontal size={20} />
          </button>
        </div>

        {/* Search bar */}
        <div className="max-w-2xl mx-auto px-4 pb-3">
          <div className="flex items-center gap-2 bg-white/15 rounded-xl px-3 py-2.5">
            <Search size={16} className="text-white/60 flex-shrink-0" />
            <input type="text" value={search} onChange={(e) => handleSearch(e.target.value)}
              placeholder="Search by name or number..."
              className="flex-1 bg-transparent outline-none text-sm text-white placeholder:text-white/50 font-medium" />
          </div>
        </div>
      </div>

      {/* Filters panel */}
      {showFilters && (
        <div className="bg-white border-b border-gray-200 shadow-sm">
          <div className="max-w-2xl mx-auto px-4 py-3">
            <div className="mb-3">
              <div className="text-xs font-bold text-gray-500 uppercase tracking-wide mb-2">Zone</div>
              <div className="flex flex-wrap gap-1.5">
                {ZONES.map((z) => (
                  <button key={z} onClick={() => handleZone(z)}
                    className={`text-xs font-bold px-2.5 py-1 rounded-lg border transition-all ${zone === z ? "bg-[#3b5bdb] border-[#3b5bdb] text-white" : "bg-white border-gray-200 text-gray-600 hover:border-blue-300"}`}>
                    {z}
                  </button>
                ))}
              </div>
            </div>
            <div>
              <div className="text-xs font-bold text-gray-500 uppercase tracking-wide mb-2">Train Type</div>
              <div className="flex flex-wrap gap-1.5">
                {TYPES.map((t) => (
                  <button key={t} onClick={() => handleType(t)}
                    className={`text-xs font-bold px-2.5 py-1 rounded-lg border transition-all ${type === t ? "bg-[#3b5bdb] border-[#3b5bdb] text-white" : "bg-white border-gray-200 text-gray-600 hover:border-blue-300"}`}>
                    {t}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      <main className="max-w-2xl mx-auto px-4 py-4 pb-24">
        {!loading && trains.length > 0 && (
          <p className="text-xs text-gray-500 mb-3">
            Showing <span className="font-bold text-gray-700">{trains.length}</span> of <span className="font-bold text-gray-700">{total}</span> trains
          </p>
        )}

        {error && (
          <div className="bg-red-50 border border-red-200 rounded-2xl p-4 flex items-center gap-3 mb-4">
            <WifiOff size={18} className="text-red-400 flex-shrink-0" />
            <div><div className="text-sm font-bold text-red-600">Failed to load trains</div><div className="text-xs text-red-400">{error}</div></div>
          </div>
        )}

        {loading && trains.length === 0 && (
          <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
            <div className="divide-y divide-gray-100">
              {[...Array(8)].map((_, i) => (
                <div key={i} className="px-4 py-3.5 flex items-center gap-3">
                  <div className="w-10 h-10 shimmer rounded-xl flex-shrink-0" />
                  <div className="flex-1 space-y-1.5">
                    <div className="h-4 w-40 shimmer rounded" />
                    <div className="h-3 w-24 shimmer rounded" />
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {trains.length > 0 && (
          <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
            <div className="divide-y divide-gray-100">
              {trains.map((t, i) => {
                const num = t.trainNumber || t.number;
                const name = t.trainName || t.name;
                const src = t.sourceStationCode || t.from;
                const dst = t.destinationStationCode || t.to;
                return (
                  <div key={i} className="px-4 py-3.5 flex items-center gap-3 hover:bg-blue-50 transition-colors cursor-pointer"
                    onClick={() => router.push(`/train/${num}`)}>
                    <div className="w-10 h-10 rounded-xl bg-blue-50 flex items-center justify-center flex-shrink-0">
                      <Train size={16} className="text-[#3b5bdb]" strokeWidth={1.8} />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="text-sm font-bold text-gray-800 truncate">{name}</div>
                      <div className="flex items-center gap-1.5 mt-0.5">
                        <span className="text-[10px] font-bold text-[#3b5bdb]">{num}</span>
                        {src && dst && <span className="text-[10px] text-gray-400">{src} → {dst}</span>}
                      </div>
                    </div>
                    <ChevronRight size={14} className="text-gray-300 flex-shrink-0" />
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {trains.length > 0 && trains.length < total && (
          <button onClick={loadMore} disabled={loading}
            className="w-full mt-4 bg-white border border-gray-200 text-[#3b5bdb] font-bold py-3 rounded-2xl text-sm hover:bg-blue-50 transition-colors disabled:opacity-50">
            {loading ? "Loading..." : `Load More (${total - trains.length} remaining)`}
          </button>
        )}
      </main>
    </div>
  );
}
