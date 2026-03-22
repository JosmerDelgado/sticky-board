import Link from 'next/link';

export const dynamic = 'force-dynamic';

/**
 * Landing page. Redirects users to the main board.
 */
export default function Home() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center bg-gradient-to-br from-indigo-50 to-violet-50 px-4 text-center">
      <h1 className="mb-3 text-5xl font-bold tracking-tight text-indigo-900">Sticky Board</h1>
      <p className="mb-8 max-w-md text-lg text-indigo-600">
        A collaborative brainstorming board for teams to organize ideas and make decisions together.
      </p>
      <Link
        href="/board"
        className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-6 py-3 text-base font-semibold text-white shadow-lg transition-all duration-150 hover:bg-indigo-700 hover:shadow-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 focus-visible:ring-offset-2"
      >
        Open Board
        <svg
          aria-hidden="true"
          className="h-5 w-5"
          fill="none"
          viewBox="0 0 24 24"
          stroke="currentColor"
          strokeWidth={2}
        >
          <path strokeLinecap="round" strokeLinejoin="round" d="M13 7l5 5m0 0l-5 5m5-5H6" />
        </svg>
      </Link>
    </main>
  );
}
