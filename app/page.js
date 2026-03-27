"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import Navbar from "./components/Navbar";
import BottomNav from "./components/BottomNav";
import TrainCard from "./components/TrainCard";
import {
  Train, Radio, ArrowLeftRight, Map, Star,
  Clock, ChevronRight, Ticket, Calendar, Bell, Info, TrendingUp, Users
} from "lucide-react";
import { getRecentSearches, clearRecentSearches, getFavorites } from "@/lib/storage";
import { searchStations } from "@/lib/api";

const quickActions = [
  { href: "/search", Icon: Ticket, label: "Train\nSearch" },
  { href: "/between", Icon: ArrowLeftRight, label: "Between\nStations" },
  { href: "/tracking", Icon: Radio, label: "Train Live\nStatus" },
  { href: "/trains", Icon: Train, label: "All\nTrains" },
  { href: "/map", Icon: Map, label: "Rail\nMap" },
  { href: "/favorites", Icon: Star, label: "Saved\nTrains" },
  { href: "/search", Icon: Users, label: "Seat\nAvailability" },
  { href: "/search", Icon: Calendar, label: "Train\nSchedule" },
  { href: "/map", Icon: Bell, label: "Station\nBoard" },
  { href: "/search", Icon: TrendingUp, label: "Delay\nAnalysis" },
  { href: "/search", Icon: Info, label: "Train\nInfo" },
];

export default function HomePage() {
  const router = useRouter();
  const [from, setFrom] = useState("");
  const [to, setTo] = useState("");
  const [date, setDate] = useState(new Date().toISOString().split("T")[0]);
  const [recents, setRecents] = useState([]);
  const [favorites, setFavorites] = useState([]);
  const [fromSugg, setFromSugg] = useState([]);
  const [toSugg, setToSugg] = useState([]);
  const [activeField, setActiveField] = useState(null);

  useEffect(() => {
    setRecents(getRecentSearches());
    setFavorites(getFavorites().slice(0, 2));
  }, []);

  function filterStations(val) {
    if (val.length < 2) return;
    searchStations(val)
      .then((data) => {
        const list = (Array.isArray(data) ? data : []).slice(0, 5);
        if (activeField === "from") setFromSugg(list);
        else if (activeField === "to") setToSugg(list);
      })
      .catch(() => {});
  }

  function handleFromChange(val) {
    setFrom(val);
    setActiveField("from");
    clearTimeout(window.__stDebounce);
    window.__stDebounce = setTimeout(() => filterStations(val), 300);
  }

  function handleToChange(val) {
    setTo(val);
    setActiveField("to");
    clearTimeout(window.__stDebounce);
    window.__stDebounce = setTimeout(() => filterStations(val), 300);
  }

  function handleSwap() { setFrom(to); setTo(from); }

  function handleSearch() {
    if (from && to) router.push(`/between?from=${encodeURIComponent(from)}&to=${encodeURIComponent(to)}&date=${date}`);
    else router.push("/between");
  }

  return (
    <div className="flex flex-col min-h-screen bg-[#f0f4f8]">
      {/* Blue header section */}
      <div className="bg-[#3b5bdb] pb-6">
        <Navbar />
        {/* Greeting */}
        <div className="max-w-2xl mx-auto px-4 pt-2 pb-4">
          <p className="text-blue-200 text-sm">Good Morning 👋</p>
          <h2 className="text-white font-bold text-xl">Find Your Train</h2>
        </div>

        {/* Search Card */}
        <div className="max-w-2xl mx-auto px-4">
          <div className="bg-white rounded-3xl shadow-lg p-5">
            {/* Origin */}
            <div className="mb-4 relative">
              <label className="text-xs font-bold text-gray-500 uppercase tracking-wide block mb-1.5">Origin</label>
              <div className="flex items-center gap-2 border-b-2 border-gray-200 focus-within:border-[#3b5bdb] pb-2 transition-colors">
                <Train size={16} className="text-gray-400 flex-shrink-0" strokeWidth={1.8} />
                <input
                  type="text"
                  value={from}
                  onChange={(e) => handleFromChange(e.target.value)}
                  onFocus={() => setActiveField("from")}
                  onBlur={() => setTimeout(() => setActiveField(null), 150)}
                  placeholder="Origin"
                  className="flex-1 outline-none text-sm font-semibold text-gray-800 placeholder:text-gray-400 bg-transparent"
                />
                <ChevronDown16 />
              </div>
              {activeField === "from" && fromSugg.length > 0 && (
                <div className="absolute top-full left-0 right-0 bg-white border border-gray-200 rounded-xl shadow-xl z-50 overflow-hidden slide-up mt-1">
                  {fromSugg.map((s, i) => (
                    <button key={s.code} onMouseDown={() => { setFrom(s.name); setFromSugg([]); }}
                      className={`w-full text-left px-4 py-2.5 text-sm hover:bg-blue-50 flex items-center justify-between ${i < fromSugg.length - 1 ? "border-b border-gray-100" : ""}`}>
                      <span className="font-medium text-gray-800">{s.name}</span>
                      <ChevronRight size={14} className="text-gray-300" />
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* Swap button */}
            <div className="flex justify-end mb-4 -mt-2">
              <button onClick={handleSwap} className="w-8 h-8 rounded-full bg-blue-50 border border-blue-100 flex items-center justify-center text-[#3b5bdb] hover:bg-blue-100 transition-colors">
                <ArrowLeftRight size={14} />
              </button>
            </div>

            {/* Destination */}
            <div className="mb-4 relative">
              <label className="text-xs font-bold text-gray-500 uppercase tracking-wide block mb-1.5">Destination</label>
              <div className="flex items-center gap-2 border-b-2 border-gray-200 focus-within:border-[#3b5bdb] pb-2 transition-colors">
                <Train size={16} className="text-gray-400 flex-shrink-0" strokeWidth={1.8} />
                <input
                  type="text"
                  value={to}
                  onChange={(e) => handleToChange(e.target.value)}
                  onFocus={() => setActiveField("to")}
                  onBlur={() => setTimeout(() => setActiveField(null), 150)}
                  placeholder="Destination"
                  className="flex-1 outline-none text-sm font-semibold text-gray-800 placeholder:text-gray-400 bg-transparent"
                />
                <ChevronDown16 />
              </div>
              {activeField === "to" && toSugg.length > 0 && (
                <div className="absolute top-full left-0 right-0 bg-white border border-gray-200 rounded-xl shadow-xl z-50 overflow-hidden slide-up mt-1">
                  {toSugg.map((s, i) => (
                    <button key={s.code} onMouseDown={() => { setTo(s.name); setToSugg([]); }}
                      className={`w-full text-left px-4 py-2.5 text-sm hover:bg-blue-50 flex items-center justify-between ${i < toSugg.length - 1 ? "border-b border-gray-100" : ""}`}>
                      <span className="font-medium text-gray-800">{s.name}</span>
                      <ChevronRight size={14} className="text-gray-300" />
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* Date */}
            <div className="mb-5">
              <label className="text-xs font-bold text-gray-500 uppercase tracking-wide block mb-1.5">Departure Date</label>
              <div className="flex items-center gap-2 border-b-2 border-gray-200 focus-within:border-[#3b5bdb] pb-2 transition-colors">
                <input
                  type="date"
                  value={date}
                  onChange={(e) => setDate(e.target.value)}
                  min={new Date().toISOString().split("T")[0]}
                  className="flex-1 outline-none text-sm font-semibold text-gray-800 bg-transparent"
                />
                <Calendar size={16} className="text-gray-400 flex-shrink-0" />
              </div>
            </div>

            {/* Search button */}
            <button
              onClick={handleSearch}
              className="w-full bg-[#3b5bdb] hover:bg-[#3451c7] text-white font-bold py-3.5 rounded-2xl transition-colors shadow-lg shadow-blue-500/25 text-sm"
            >
              Search Trains
            </button>
          </div>
        </div>
      </div>

      {/* Main content */}
      <main className="max-w-2xl w-full mx-auto px-4 pb-24">
        {/* Quick Actions Grid */}
        <div className="mt-6 mb-6">
          <div className="grid grid-cols-4 gap-3">
            {quickActions.map(({ href, Icon, label }, i) => (
              <Link key={i} href={href}>
                <div className="flex flex-col items-center gap-2 p-2">
                  <div className="w-12 h-12 rounded-2xl bg-blue-50 flex items-center justify-center shadow-sm hover:bg-blue-100 transition-colors">
                    <Icon size={20} className="text-[#3b5bdb]" strokeWidth={1.8} />
                  </div>
                  <span className="text-[10px] text-gray-500 text-center leading-tight font-medium whitespace-pre-line">{label}</span>
                </div>
              </Link>
            ))}
          </div>
        </div>

        {/* Recent Searches */}
        {recents.length > 0 && (
          <section className="mb-6">
            <div className="flex items-center justify-between mb-3">
              <h2 className="text-sm font-bold text-gray-800">Recent Searches</h2>
              <button onClick={() => { clearRecentSearches(); setRecents([]); }} className="text-xs text-[#3b5bdb] font-semibold">Clear</button>
            </div>
            <div className="flex flex-wrap gap-2">
              {recents.map((r, i) => (
                <Link key={i} href={`/search?q=${encodeURIComponent(r.query)}`}>
                  <div className="flex items-center gap-1.5 bg-white border border-gray-200 rounded-xl px-3 py-2 shadow-sm hover:border-blue-300 transition-colors">
                    <Clock size={12} className="text-gray-400" />
                    <span className="text-xs font-medium text-gray-600">{r.query}</span>
                  </div>
                </Link>
              ))}
            </div>
          </section>
        )}

        {/* Saved Trains */}
        {favorites.length > 0 && (
          <section className="mb-6">
            <div className="flex items-center justify-between mb-3">
              <h2 className="text-sm font-bold text-gray-800">Saved Trains</h2>
              <Link href="/favorites" className="text-xs text-[#3b5bdb] font-semibold flex items-center gap-1">
                View all <ChevronRight size={12} />
              </Link>
            </div>
            <div className="flex flex-col gap-3">
              {favorites.map((t) => <TrainCard key={t.id} train={t} />)}
            </div>
          </section>
        )}

        {/* Info tip */}
        <div className="bg-blue-50 border border-blue-100 rounded-2xl p-4 flex gap-3 items-start">
          <div className="w-8 h-8 rounded-xl bg-[#3b5bdb] flex items-center justify-center flex-shrink-0">
            <Radio size={15} className="text-white" strokeWidth={2} />
          </div>
          <div>
            <p className="text-sm font-bold text-gray-800">Live Train Tracking</p>
            <p className="text-xs text-gray-500 mt-0.5">Track any running train in real-time with RailSathi.</p>
            <Link href="/tracking" className="text-xs text-[#3b5bdb] font-bold mt-1.5 inline-block">Track Now →</Link>
          </div>
        </div>
      </main>

      <BottomNav />
    </div>
  );
}

function ChevronDown16() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" className="text-gray-400">
      <path d="M6 9l6 6 6-6" />
    </svg>
  );
}
