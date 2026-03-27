export function TrainCardSkeleton() {
  return (
    <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-4">
      <div className="flex items-start gap-3 mb-3">
        <div className="w-10 h-10 shimmer rounded-xl flex-shrink-0" />
        <div className="flex-1">
          <div className="h-4 w-40 shimmer rounded mb-2" />
          <div className="h-3 w-24 shimmer rounded" />
        </div>
        <div className="h-6 w-14 shimmer rounded-lg" />
      </div>
      <div className="flex items-center gap-2">
        <div className="h-12 w-16 shimmer rounded-lg" />
        <div className="flex-1 h-4 shimmer rounded" />
        <div className="h-12 w-16 shimmer rounded-lg" />
      </div>
      <div className="mt-3 pt-3 border-t border-gray-100 flex gap-1">
        {[...Array(7)].map((_, i) => <div key={i} className="h-5 w-6 shimmer rounded" />)}
      </div>
    </div>
  );
}

export function PageSkeleton({ count = 3 }) {
  return (
    <div className="flex flex-col gap-3 px-4">
      {[...Array(count)].map((_, i) => <TrainCardSkeleton key={i} />)}
    </div>
  );
}

export function DetailSkeleton() {
  return (
    <div className="space-y-3 px-4">
      <div className="bg-white rounded-2xl p-5 shadow-sm">
        <div className="h-5 w-24 shimmer rounded mb-3" />
        <div className="h-6 w-52 shimmer rounded mb-4" />
        <div className="flex gap-3">
          <div className="h-14 w-20 shimmer rounded-xl" />
          <div className="flex-1 h-14 shimmer rounded-xl" />
          <div className="h-14 w-20 shimmer rounded-xl" />
        </div>
      </div>
      {[...Array(5)].map((_, i) => (
        <div key={i} className="bg-white rounded-2xl p-4 shadow-sm flex gap-4">
          <div className="h-4 w-10 shimmer rounded" />
          <div className="flex-1 h-4 shimmer rounded" />
          <div className="h-4 w-14 shimmer rounded" />
        </div>
      ))}
    </div>
  );
}
