"use client";
import Link from "next/link";
import { useState, useEffect } from "react";
import { Star, AlertTriangle, Train } from "lucide-react";
import { isFavorite, addFavorite, removeFavorite } from "@/lib/storage";

export default function TrainCard({ train, showFavorite = true }) {
  const [fav, setFav] = useState(false);

  useEffect(() => { setFav(isFavorite(train.id)); }, [train.id]);

  function toggleFav(e) {
    e.preventDefault();
    e.stopPropagation();
    if (fav) { removeFavorite(train.id); setFav(false); }
    else { addFavorite(train); setFav(true); }
  }

  return (
    <Link href={`/train/${train.id}`} className="block card-press">
      <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden hover:shadow-md transition-shadow">
        {/* Delayed banner */}
        {train.delayed && (
          <div className="bg-red-50 border-b border-red-100 px-4 py-2 flex items-center gap-2">
            <AlertTriangle size={13} className="text-red-500" />
            <span className="text-xs font-semibold text-red-500">Running {train.delayMins} minutes late</span>
          </div>
        )}

        <div className="p-4">
          {/* Top row — train name + star */}
          <div className="flex items-start justify-between gap-2 mb-3">
            <div className="flex items-center gap-2.5 flex-1 min-w-0">
              <div className="w-10 h-10 rounded-xl bg-blue-50 flex items-center justify-center flex-shrink-0">
                <Train size={18} className="text-[#3b5bdb]" strokeWidth={1.8} />
              </div>
              <div className="min-w-0">
                <div className="text-sm font-bold text-gray-900 truncate leading-tight">{train.name}</div>
                <div className="text-xs text-gray-400 mt-0.5 flex items-center gap-1.5">
                  <span className="font-semibold text-[#3b5bdb]">{train.number}</span>
                  <span>·</span>
                  {train.classes?.slice(0, 3).map((c) => (
                    <span key={c} className="bg-gray-100 text-gray-500 px-1.5 py-0.5 rounded text-[10px] font-semibold">{c}</span>
                  ))}
                </div>
              </div>
            </div>
            <div className="flex items-center gap-1.5 flex-shrink-0">
              <span className={`text-xs font-bold px-2 py-1 rounded-lg ${train.delayed ? "bg-red-50 text-red-500" : "bg-green-50 text-green-600"}`}>
                {train.delayed ? `+${train.delayMins}m` : "On Time"}
              </span>
              {showFavorite && (
                <button onClick={toggleFav} className="w-8 h-8 flex items-center justify-center rounded-xl hover:bg-gray-50 transition-colors">
                  <Star size={16} className={fav ? "text-yellow-400 fill-yellow-400" : "text-gray-300"} />
                </button>
              )}
            </div>
          </div>

          {/* Journey row */}
          <div className="flex items-center gap-2">
            <div className="text-left">
              <div className="text-xl font-bold text-[#3b5bdb] tabular-nums">{train.departure}</div>
              <div className="text-xs font-bold text-gray-700 mt-0.5">{train.from}</div>
              <div className="text-[11px] text-gray-400 truncate max-w-[72px]">{train.fromName}</div>
            </div>

            <div className="flex-1 flex flex-col items-center gap-1 px-1">
              <div className="text-[10px] text-gray-400 font-medium">{train.duration}</div>
              <div className="w-full flex items-center gap-1">
                <div className="w-1.5 h-1.5 rounded-full bg-[#3b5bdb] flex-shrink-0" />
                <div className="flex-1 flex gap-0.5">
                  {[...Array(6)].map((_, i) => (
                    <div key={i} className="flex-1 h-0.5 bg-[#3b5bdb] rounded-full opacity-40" />
                  ))}
                </div>
                <div className="w-5 h-5 flex-shrink-0">
                  <Train size={14} className="text-[#3b5bdb]" strokeWidth={1.5} />
                </div>
                <div className="flex-1 flex gap-0.5">
                  {[...Array(6)].map((_, i) => (
                    <div key={i} className="flex-1 h-0.5 bg-[#3b5bdb] rounded-full opacity-40" />
                  ))}
                </div>
                <div className="w-1.5 h-1.5 rounded-full bg-[#3b5bdb] flex-shrink-0" />
              </div>
              <div className="text-[10px] text-gray-400">{train.distance}</div>
            </div>

            <div className="text-right">
              <div className="text-xl font-bold text-[#3b5bdb] tabular-nums">{train.arrival}</div>
              <div className="text-xs font-bold text-gray-700 mt-0.5">{train.to}</div>
              <div className="text-[11px] text-gray-400 truncate max-w-[72px] ml-auto">{train.toName}</div>
            </div>
          </div>

          {/* Days */}
          <div className="mt-3 pt-3 border-t border-gray-100 flex items-center justify-between">
            <div className="flex gap-1">
              {["M","T","W","T","F","S","S"].map((d, i) => {
                const dayNames = ["Mon","Tue","Wed","Thu","Fri","Sat","Sun"];
                const active = train.days.some((td) => td.startsWith(dayNames[i].slice(0,3)));
                return (
                  <span key={i} className={`text-[10px] font-bold w-6 h-5 flex items-center justify-center rounded ${active ? "bg-blue-100 text-[#3b5bdb]" : "text-gray-300"}`}>
                    {d}
                  </span>
                );
              })}
            </div>
            <span className="text-[11px] text-[#3b5bdb] font-semibold">View Details →</span>
          </div>
        </div>
      </div>
    </Link>
  );
}
