"use client";
import { useState, useEffect, Suspense } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import { PageSkeleton } from "../components/LoaderSkeleton";
import TrainCard from "../components/TrainCard";
import EmptyState from "../components/EmptyState";
import { ArrowLeft, SlidersHorizontal, SearchX, WifiOff } from "lucide-react";
import { searchTrains } from "@/lib/api";
import { normalizeSearchResult } from "@/lib/normalize";
import { addRecentSearch } from "@/lib/storage";

function getWeekDays() {
  const days = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
  const today = new Date();
  return Array.from({ length: 5 }, (_, i) => {
    const d = new Date(today);
    d.setDate(today.getDate() + i);
    return { label: days[d.getDay()], date: d.getDate(), full: d.toISOString().split("T")[0] };
  });
}

function SearchContent() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const query = searchParams.get("q") || "";
  const [results, setResults] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [searched, setSearched] = useState(false);
  const [selectedDay, setSelectedDay] = useState(0);
  const weekDays = getWeekDays();

  useEffect(() => {
    if (!query.trim()) return;
    setLoading(true);
    setError(null);
    setSearched(true);

    searchTrains(query)
      .then((data) => {
        const normalized = (Array.isArray(data) ? data : []).map(normalizeSearchResult);
        setResults(normalized);
        addRecentSearch({ query, type: "search", timestamp: Date.now() });
      })
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, [query]);

  return (
    <div className="flex flex-col min-h-screen bg-[#f0f4f8]">
      {/* Blue header */}
      <div className="bg-[#3b5bdb] sticky top-0 z-50">
        <div className="max-w-2xl mx-auto px-4 h-14 flex items-center gap-3">
          <button onClick={() => router.back()} className="text-white/80 hover:text-white">
            <ArrowLeft size={22} />
          </button>
          <h1 className="flex-1 text-center text-white font-bold text-base">Search Results</h1>
          <button className="text-white/80 hover:text-white">
            <SlidersHorizontal size={20} />
          </button>
        </div>

        {/* Date strip */}
        <div className="max-w-2xl mx-auto px-4 pb-3">
          <div className="flex gap-2">
            {weekDays.map((d, i) => (
              <button key={i} onClick={() => setSelectedDay(i)}
                className={`flex-1 flex flex-col items-center py-2 rounded-xl transition-all ${selectedDay === i ? "bg-white text-[#3b5bdb]" : "text-blue-200 hover:bg-white/10"}`}>
                <span className="text-[10px] font-semibold">{d.label}</span>
                <span className={`text-base font-bold ${selectedDay === i ? "text-[#3b5bdb]" : "text-white"}`}>{d.date}</span>
                {selectedDay === i && <div className="w-4 h-0.5 bg-[#3b5bdb] rounded-full mt-0.5" />}
              </button>
            ))}
          </div>
        </div>
      </div>

      <main className="max-w-2xl w-full mx-auto px-4 py-4 pb-24">
        {query && !loading && !error && (
          <p className="text-xs text-gray-500 mb-3">
            <span className="font-bold text-gray-700">{results.length}</span> trains found for{" "}
            <span className="text-[#3b5bdb] font-semibold">"{query}"</span>
          </p>
        )}

        {loading && <PageSkeleton count={4} />}

        {error && (
          <div className="bg-red-50 border border-red-200 rounded-2xl p-4 flex items-center gap-3">
            <WifiOff size={18} className="text-red-400 flex-shrink-0" />
            <div>
              <div className="text-sm font-bold text-red-600">Failed to load results</div>
              <div className="text-xs text-red-400 mt-0.5">{error}</div>
            </div>
          </div>
        )}

        {!loading && !error && searched && results.length === 0 && (
          <EmptyState icon={SearchX} title="No trains found"
            description={`No results for "${query}". Try a different train name or number.`} />
        )}

        {!loading && !error && results.length > 0 && (
          <div className="flex flex-col gap-3">
            {results.map((train) => <TrainCard key={train.id} train={train} />)}
          </div>
        )}

        {!query && !searched && (
          <EmptyState icon={SearchX} title="Search for trains"
            description="Enter a train name or number to get started." />
        )}
      </main>
    </div>
  );
}

export default function SearchPage() {
  return (
    <Suspense fallback={<PageSkeleton count={4} />}>
      <SearchContent />
    </Suspense>
  );
}
