"use client";
import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import MapPlaceholder from "../components/MapPlaceholder";
import { ArrowLeft, Search, MapPin, Layers, WifiOff } from "lucide-react";
import { getAllStationKVs, searchStations } from "@/lib/api";

const zones = [
  { code: "NR" }, { code: "SR" }, { code: "WR" },
  { code: "ER" }, { code: "CR" }, { code: "SCR" },
  { code: "NWR" }, { code: "ECR" }, { code: "NCR" },
];

export default function MapPage() {
  const router = useRouter();
  const [selectedZone, setSelectedZone] = useState(null);
  const [search, setSearch] = useState("");
  const [stations, setStations] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const debounceRef = useState(null);

  // Load all stations on mount
  useEffect(() => {
    setLoading(true);
    getAllStationKVs()
      .then((data) => {
        const list = (Array.isArray(data) ? data : []).map(([code, name]) => ({ code, name }));
        setStations(list);
      })
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, []);

  // Live search
  useEffect(() => {
    if (!search.trim() || search.length < 2) return;
    const t = setTimeout(() => {
      searchStations(search)
        .then((data) => setStations(Array.isArray(data) ? data : []))
        .catch(() => {});
    }, 300);
    return () => clearTimeout(t);
  }, [search]);

  const filtered = search.length < 2
    ? stations.slice(0, 50)
    : stations.filter((s) =>
        s.name?.toLowerCase().includes(search.toLowerCase()) ||
        s.code?.toLowerCase().includes(search.toLowerCase())
      ).slice(0, 50);

  return (
    <div className="min-h-screen bg-[#f0f4f8]">
      <div className="bg-[#3b5bdb] sticky top-0 z-50">
        <div className="max-w-2xl mx-auto px-4 h-14 flex items-center gap-3">
          <button onClick={() => router.back()} className="text-white/80 hover:text-white"><ArrowLeft size={22} /></button>
          <h1 className="flex-1 text-center text-white font-bold text-base">Rail Map</h1>
          <div className="w-8" />
        </div>
      </div>

      <main className="max-w-2xl mx-auto px-4 py-5 pb-24">
        <MapPlaceholder label="Indian Railway Network Map" height="h-56" />

        {/* Zone filter */}
        <div className="mt-4 mb-4">
          <div className="flex items-center gap-2 mb-3">
            <Layers size={14} className="text-gray-400" strokeWidth={1.8} />
            <span className="text-xs font-bold text-gray-500 uppercase tracking-widest">Railway Zones</span>
          </div>
          <div className="flex flex-wrap gap-2">
            {zones.map((z) => (
              <button key={z.code} onClick={() => setSelectedZone(selectedZone === z.code ? null : z.code)}
                className={`text-xs font-bold px-3 py-1.5 rounded-xl border transition-all ${selectedZone === z.code ? "bg-[#3b5bdb] border-[#3b5bdb] text-white shadow-sm" : "bg-white border-gray-200 text-gray-600 hover:border-blue-300"}`}>
                {z.code}
              </button>
            ))}
          </div>
        </div>

        {/* Station list */}
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
          <div className="p-3 border-b border-gray-100">
            <div className="flex items-center gap-2 bg-gray-50 rounded-xl px-3 py-2.5 border border-gray-200 focus-within:border-[#3b5bdb] transition-colors">
              <Search size={15} className="text-gray-400 flex-shrink-0" strokeWidth={1.8} />
              <input type="text" value={search} onChange={(e) => setSearch(e.target.value)}
                placeholder="Search stations..."
                className="flex-1 outline-none text-sm text-gray-700 placeholder:text-gray-400 bg-transparent" />
            </div>
          </div>

          {error && (
            <div className="p-4 flex items-center gap-2 text-red-500">
              <WifiOff size={16} /><span className="text-xs">{error}</span>
            </div>
          )}

          {loading && (
            <div className="p-4 space-y-2">
              {[...Array(5)].map((_, i) => <div key={i} className="h-10 shimmer rounded-xl" />)}
            </div>
          )}

          <div className="divide-y divide-gray-100 max-h-72 overflow-y-auto scrollbar-hide">
            {filtered.map((s) => (
              <div key={s.code} className="px-4 py-3 flex items-center gap-3 hover:bg-blue-50 transition-colors cursor-pointer"
                onClick={() => router.push(`/stations/${s.code}`)}>
                <div className="w-8 h-8 rounded-xl bg-blue-50 flex items-center justify-center flex-shrink-0">
                  <MapPin size={14} className="text-[#3b5bdb]" strokeWidth={1.8} />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="text-sm font-semibold text-gray-800 truncate">{s.name}</div>
                  <div className="text-xs text-gray-400 font-mono">{s.code}</div>
                </div>
              </div>
            ))}
            {!loading && filtered.length === 0 && (
              <div className="px-4 py-8 text-center text-sm text-gray-400">No stations found</div>
            )}
          </div>
        </div>
      </main>
    </div>
  );
}
