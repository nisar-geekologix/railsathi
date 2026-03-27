"use client";
import { useState, useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import TrainCard from "../components/TrainCard";
import EmptyState from "../components/EmptyState";
import { ArrowLeft, Star, Trash2, Search } from "lucide-react";
import { getFavorites, removeFavorite } from "@/lib/storage";

export default function FavoritesPage() {
  const router = useRouter();
  const [favorites, setFavorites] = useState([]);

  useEffect(() => { setFavorites(getFavorites()); }, []);

  function handleRemove(id) {
    removeFavorite(id);
    setFavorites(getFavorites());
  }

  return (
    <div className="min-h-screen bg-[#f0f4f8]">
      <div className="bg-[#3b5bdb] sticky top-0 z-50">
        <div className="max-w-2xl mx-auto px-4 h-14 flex items-center gap-3">
          <button onClick={() => router.back()} className="text-white/80 hover:text-white"><ArrowLeft size={22} /></button>
          <h1 className="flex-1 text-center text-white font-bold text-base">Saved Trains</h1>
          {favorites.length > 0 && (
            <div className="flex items-center gap-1 bg-white/20 rounded-xl px-2 py-1">
              <Star size={12} className="text-yellow-300" fill="currentColor" />
              <span className="text-white text-xs font-bold">{favorites.length}</span>
            </div>
          )}
        </div>
      </div>

      <main className="max-w-2xl mx-auto px-4 py-5 pb-24">
        {favorites.length === 0 ? (
          <EmptyState
            icon={Star}
            title="No saved trains"
            description="Tap the star icon on any train card to save it here for quick access."
            action={
              <Link href="/search"
                className="flex items-center gap-2 bg-[#3b5bdb] hover:bg-[#3451c7] text-white px-5 py-3 rounded-2xl text-sm font-bold transition-colors shadow-lg shadow-blue-500/20">
                <Search size={15} /> Search Trains
              </Link>
            }
          />
        ) : (
          <div className="flex flex-col gap-3">
            {favorites.map((train) => (
              <div key={train.id} className="relative">
                <TrainCard train={train} showFavorite={false} />
                <button onClick={() => handleRemove(train.id)}
                  className="absolute top-4 right-4 w-8 h-8 rounded-xl bg-red-50 border border-red-100 flex items-center justify-center text-red-400 hover:bg-red-100 transition-all"
                  aria-label="Remove">
                  <Trash2 size={14} />
                </button>
              </div>
            ))}
          </div>
        )}
      </main>
    </div>
  );
}
