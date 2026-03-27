"use client";
import { Navigation } from "lucide-react";

export default function MapPlaceholder({ lat, lng, label, height = "h-64" }) {
  return (
    <div className={`${height} bg-blue-50 rounded-2xl border border-blue-100 flex flex-col items-center justify-center gap-3 relative overflow-hidden`}>
      <div
        className="absolute inset-0 opacity-[0.08]"
        style={{
          backgroundImage: "linear-gradient(#3b5bdb 1px, transparent 1px), linear-gradient(90deg, #3b5bdb 1px, transparent 1px)",
          backgroundSize: "40px 40px",
        }}
      />
      {lat && lng && (
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2">
          <div className="relative">
            <div className="w-4 h-4 rounded-full bg-[#3b5bdb] z-10 relative shadow-lg" />
            <div className="absolute inset-0 w-4 h-4 rounded-full bg-[#3b5bdb] animate-ping opacity-30" />
          </div>
        </div>
      )}
      <div className="relative z-10 flex flex-col items-center gap-2 text-center px-6">
        <div className="w-12 h-12 rounded-2xl bg-white shadow-sm flex items-center justify-center">
          <Navigation size={22} className="text-[#3b5bdb]" strokeWidth={1.5} />
        </div>
        <p className="text-sm font-bold text-gray-700">{label || "Map View"}</p>
        {lat && lng && <p className="text-xs text-gray-400 font-mono">{lat.toFixed(4)}°N, {lng.toFixed(4)}°E</p>}
        <p className="text-xs text-gray-400 mt-0.5">Add Google Maps API key to enable live map</p>
      </div>
    </div>
  );
}
