"use client";
import Link from "next/link";
import { Bell, Train } from "lucide-react";

export default function Navbar({ title, showBack, onBack, rightAction }) {
  if (title) {
    return (
      <header className="sticky top-0 z-50 bg-[#3b5bdb]">
        <div className="max-w-2xl mx-auto px-4 h-14 flex items-center gap-3">
          {showBack && (
            <button
              onClick={onBack}
              className="w-8 h-8 flex items-center justify-center text-white/80 hover:text-white transition-colors"
            >
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                <path d="M19 12H5M12 5l-7 7 7 7" />
              </svg>
            </button>
          )}
          <h1 className="flex-1 text-center text-white font-bold text-base tracking-wide">{title}</h1>
          {rightAction ? rightAction : <div className="w-8" />}
        </div>
      </header>
    );
  }

  return (
    <header className="sticky top-0 z-50 bg-[#3b5bdb]">
      <div className="max-w-2xl mx-auto px-4 h-14 flex items-center justify-between">
        <Link href="/" className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-xl bg-white/20 flex items-center justify-center">
            <Train size={16} className="text-white" strokeWidth={2.5} />
          </div>
          <span className="text-white font-bold text-lg tracking-tight">Rail<span className="text-orange-400">Sathi</span></span>
        </Link>
        <button className="w-9 h-9 rounded-full bg-white/15 flex items-center justify-center text-white hover:bg-white/25 transition-colors relative">
          <Bell size={18} />
          <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-red-400 rounded-full border border-[#3b5bdb]" />
        </button>
      </div>
    </header>
  );
}
