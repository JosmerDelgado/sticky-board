'use client';

/**
 * Skeleton placeholder card matching sticky note dimensions.
 * Prevents layout shift during initial data load.
 */
export function SkeletonCard() {
  return (
    <div
      aria-hidden="true"
      className="animate-pulse rounded-xl bg-gray-100 p-4"
      style={{ minHeight: '160px' }}
    >
      <div className="mb-3 h-4 w-3/4 rounded bg-gray-200" />
      <div className="mb-2 h-4 w-full rounded bg-gray-200" />
      <div className="mb-2 h-4 w-5/6 rounded bg-gray-200" />
      <div className="mb-6 h-4 w-2/3 rounded bg-gray-200" />
      <div className="mt-4 flex items-center gap-2">
        <div className="h-6 w-6 rounded-full bg-gray-200" />
        <div className="h-3 w-24 rounded bg-gray-200" />
      </div>
    </div>
  );
}
