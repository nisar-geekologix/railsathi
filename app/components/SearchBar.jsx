"use client";
import { useState, useEffect, useRef } from "react";
import { useRouter } from "next/navigation";
import { Search, MapPin, X, ChevronDown } from "lucide-react";
import { searchStations } from "@/lib/api";
import { addRecentSearch } from "@/lib/storage";

export default function SearchBar({ placeholder = "Search trains or stations...", autoFocus = false }) {
  const [query, setQuery] = useState("");
  const [suggestions, setSuggestions] = useState([]);
  const [showSuggestions, setShowSuggestions] = useState(false);
  const debounceRef = useRef(null);
  const router = useRouter();
  const wrapperRef = useRef(null);

  useEffect(() => {
    function handleClickOutside(e) {
      if (wrapperRef.current && !wrapperRef.current.contains(e.target)) {
        setShowSuggestions(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  function handleChange(e) {
    const val = e.target.value;
    setQuery(val);
    clearTimeout(debounceRef.current);
    if (val.trim().length < 2) { setSuggestions([]); setShowSuggestions(false); return; }
    debounceRef.current = setTimeout(() => {
      searchStations(val)
        .then((data) => {
          setSuggestions((Array.isArray(data) ? data : []).slice(0, 6));
          setShowSuggestions(true);
        })
        .catch(() => {});
    }, 280);
  }

  function handleSubmit(e) {
    e.preventDefault();
    if (!query.trim()) return;
    addRecentSearch({ query: query.trim(), type: "search", timestamp: Date.now() });
    router.push(`/search?q=${encodeURIComponent(query.trim())}`);
    setShowSuggestions(false);
  }

  function handleSuggestionClick(s) {
    setQuery(s.name);
    setShowSuggestions(false);
    addRecentSearch({ query: s.name, type: "station", code: s.code, timestamp: Date.now() });
    router.push(`/search?q=${encodeURIComponent(s.name)}`);
  }

  return (
    <div ref={wrapperRef} className="relative w-full">
      <form onSubmit={handleSubmit}>
        <div className="flex items-center gap-2 bg-white rounded-2xl border border-gray-200 px-4 py-3 shadow-sm focus-within:border-[#3b5bdb] focus-within:shadow-md transition-all">
          <Search size={18} className="text-gray-400 flex-shrink-0" />
          <input
            type="text"
            value={query}
            onChange={handleChange}
            onFocus={() => suggestions.length > 0 && setShowSuggestions(true)}
            placeholder={placeholder}
            autoFocus={autoFocus}
            className="flex-1 bg-transparent outline-none text-sm text-gray-800 placeholder:text-gray-400 font-medium"
          />
          {query && (
            <button type="button" onClick={() => { setQuery(""); setSuggestions([]); setShowSuggestions(false); }}>
              <X size={16} className="text-gray-400 hover:text-gray-600 transition-colors" />
            </button>
          )}
          <button type="submit" className="bg-[#3b5bdb] text-white text-xs font-bold px-3 py-1.5 rounded-xl hover:bg-[#3451c7] transition-colors">
            Search
          </button>
        </div>
      </form>

      {showSuggestions && suggestions.length > 0 && (
        <div className="absolute top-full left-0 right-0 mt-1.5 bg-white border border-gray-200 rounded-2xl shadow-xl z-50 overflow-hidden slide-up">
          {suggestions.map((s, i) => (
            <button
              key={s.code}
              onClick={() => handleSuggestionClick(s)}
              className={`w-full text-left px-4 py-3 flex items-center gap-3 hover:bg-blue-50 transition-colors ${i < suggestions.length - 1 ? "border-b border-gray-100" : ""}`}
            >
              <div className="w-8 h-8 rounded-full bg-blue-50 flex items-center justify-center flex-shrink-0">
                <MapPin size={14} className="text-[#3b5bdb]" />
              </div>
              <div className="flex-1 min-w-0">
                <div className="text-sm font-semibold text-gray-800 truncate">{s.name}</div>
                <div className="text-xs text-gray-400 mt-0.5">{s.code}</div>
              </div>
              <ChevronDown size={14} className="text-gray-300 rotate-[-90deg] flex-shrink-0" />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
