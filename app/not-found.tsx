export const dynamic = 'force-dynamic';

/**
 * Custom 404 page.
 */
export default function NotFound() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center px-4 text-center">
      <h1 className="mb-4 text-6xl font-bold text-gray-200">404</h1>
      <p className="mb-8 text-xl text-gray-600">Page not found</p>
      <a
        href="/"
        className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-700"
      >
        Go home
      </a>
    </main>
  );
}
