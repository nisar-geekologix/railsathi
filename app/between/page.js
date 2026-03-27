"use client";
import { useState, useRef, Suspense, useEffect } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import TrainCard from "../components/TrainCard";
import { PageSkeleton } from "../components/LoaderSkeleton";
import EmptyState from "../components/EmptyState";
import { ArrowLeft, ArrowLeftRight, Calendar, Train, WifiOff } from "lucide-react";
import { getTrainsBetween, searchStations } from "@/lib/api";
import { normalizeTrainsBetween } from "@/lib/normalize";

function StationInput({ label, value, onChange, placeholder, stationCode, onCodeChange }) {
  const [suggestions, setSuggestions] = useState([]);
  const [show, setShow] = useState(false);
  const debounce = useRef(null);

  function handleChange(e) {
    const val = e.target.value;
    onChange(val);
    clearTimeout(debounce.current);
    if (val.length < 2) { setSuggestions([]); setShow(false); return; }
    debounce.current = setTimeout(() => {
      searchStations(val)
        .then((data) => { setSuggestions((Array.isArray(data) ? data : []).slice(0, 6)); setShow(true); })
        .catch(() => setShow(false));
    }, 300);
  }

  return (
    <div className="relative">
      <label className="text-xs font-bold text-gray-500 uppercase tracking-wide block mb-1.5">{label}</label>
      <div className="flex items-center gap-2 border-b-2 border-gray-200 focus-within:border-[#3b5bdb] pb-2 transition-colors">
        <Train size={16} className="text-gray-400 flex-shrink-0" strokeWidth={1.8} />
        <input type="text" value={value} onChange={handleChange} onBlur={() => setTimeout(() => setShow(false), 150)}
          placeholder={placeholder}
          className="flex-1 outline-none text-sm font-semibold text-gray-800 placeholder:text-gray-400 bg-transparent" />
        {stationCode && <span className="text-[10px] font-bold text-[#3b5bdb] bg-blue-50 px-1.5 py-0.5 rounded">{stationCode}</span>}
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" className="text-gray-400 flex-shrink-0"><path d="M6 9l6 6 6-6" /></svg>
      </div>
      {show && suggestions.length > 0 && (
        <div className="absolute top-full left-0 right-0 bg-white border border-gray-200 rounded-xl shadow-xl z-50 overflow-hidden mt-1">
          {suggestions.map((s, i) => (
            <button key={s.code} onMouseDown={() => { onChange(s.name); onCodeChange(s.code); setShow(false); }}
              className={`w-full text-left px-4 py-3 text-sm hover:bg-blue-50 flex items-center justify-between transition-colors ${i < suggestions.length - 1 ? "border-b border-gray-100" : ""}`}>
              <div>
                <div className="font-semibold text-gray-800">{s.name}</div>
                {s.nameHindi && <div className="text-xs text-gray-400">{s.nameHindi}</div>}
              </div>
              <span className="text-xs font-bold text-[#3b5bdb] bg-blue-50 px-2 py-0.5 rounded ml-2 flex-shrink-0">{s.code}</span>
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

function BetweenContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [from, setFrom] = useState(searchParams.get("fromName") || "");
  const [fromCode, setFromCode] = useState(searchParams.get("from") || "");
  const [to, setTo] = useState(searchParams.get("toName") || "");
  const [toCode, setToCode] = useState(searchParams.get("to") || "");
  const [date, setDate] = useState(new Date().toISOString().split("T")[0]);
  const [results, setResults] = useState([]);
  const [loading, setLoading] = useState(false);
  const [searched, setSearched] = useState(false);
  const [error, setError] = useState(null);

  useEffect(() => {
    const f = searchParams.get("from");
    const t = searchParams.get("to");
    if (f && t) doSearch(f, t);
  }, []);

  function doSearch(f, t) {
    setLoading(true); setSearched(true); setError(null);
    getTrainsBetween(f, t)
      .then((data) => setResults(normalizeTrainsBetween(data)))
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }

  function handleSearch(e) {
    e.preventDefault();
    const f = fromCode || from;
    const t = toCode || to;
    if (!f.trim() || !t.trim()) { setError("Please select both stations."); return; }
    doSearch(f, t);
  }

  function handleSwap() {
    const tf = from, tfc = fromCode;
    setFrom(to); setFromCode(toCode);
    setTo(tf); setToCode(tfc);
  }

  return (
    <div className="min-h-screen bg-[#f0f4f8]">
      <div className="bg-[#3b5bdb] sticky top-0 z-50">
        <div className="max-w-2xl mx-auto px-4 h-14 flex items-center gap-3">
          <button onClick={() => router.back()} className="text-white/80 hover:text-white"><ArrowLeft size={22} /></button>
          <h1 className="flex-1 text-center text-white font-bold text-base">Trains Between Stations</h1>
          <div className="w-8" />
        </div>
      </div>
      <main className="max-w-2xl mx-auto px-4 py-5 pb-24">
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-5 mb-5">
          <form onSubmit={handleSearch} className="flex flex-col gap-4">
            <StationInput label="Origin" value={from} onChange={setFrom} placeholder="Origin station" stationCode={fromCode} onCodeChange={setFromCode} />
            <div className="flex justify-end -mt-2">
              <button type="button" onClick={handleSwap} className="w-8 h-8 rounded-full bg-blue-50 border border-blue-100 flex items-center justify-center text-[#3b5bdb] hover:bg-blue-100 transition-colors">
                <ArrowLeftRight size={14} />
              </button>
            </div>
            <StationInput label="Destination" value={to} onChange={setTo} placeholder="Destination station" stationCode={toCode} onCodeChange={setToCode} />
            <div>
              <label className="text-xs font-bold text-gray-500 uppercase tracking-wide block mb-1.5">Departure Date</label>
              <div className="flex items-center gap-2 border-b-2 border-gray-200 focus-within:border-[#3b5bdb] pb-2 transition-colors">
                <input type="date" value={date} onChange={(e) => setDate(e.target.value)} min={new Date().toISOString().split("T")[0]}
                  className="flex-1 outline-none text-sm font-semibold text-gray-800 bg-transparent" />
                <Calendar size={16} className="text-gray-400 flex-shrink-0" />
              </div>
            </div>
            {error && <p className="text-xs text-red-500">{error}</p>}
            <button type="submit" disabled={loading}
              className="w-full bg-[#3b5bdb] hover:bg-[#3451c7] disabled:bg-gray-200 disabled:text-gray-400 text-white font-bold py-3.5 rounded-2xl transition-all shadow-lg shadow-blue-500/20 disabled:shadow-none">
              {loading ? "Searching..." : "Search Trains"}
            </button>
          </form>
        </div>
        {loading && <PageSkeleton count={3} />}
        {!loading && error && (
          <div className="bg-red-50 border border-red-200 rounded-2xl p-4 flex items-center gap-3">
            <WifiOff size={18} className="text-red-400 flex-shrink-0" />
            <div><div className="text-sm font-bold text-red-600">Failed to load trains</div><div className="text-xs text-red-400 mt-0.5">{error}</div></div>
          </div>
        )}
        {!loading && !error && searched && results.length === 0 && (
          <EmptyState icon={Train} title="No trains found" description="No trains available for this route." />
        )}
        {!loading && !error && results.length > 0 && (
          <div>
            <p className="text-xs text-gray-500 mb-3"><span className="font-bold text-gray-700">{results.length}</span> trains found · {date}</p>
            <div className="flex flex-col gap-3">{results.map((t) => <TrainCard key={t.id} train={t} />)}</div>
          </div>
        )}
      </main>
    </div>
  );
}

export default function BetweenPage() {
  return <Suspense fallback={<PageSkeleton count={3} />}><BetweenContent /></Suspense>;
}
