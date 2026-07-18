import Link from "next/link";

export default function HomePage() {
  return (
    <main className="min-h-screen flex flex-col items-center justify-center p-8">
      <div className="max-w-2xl text-center">
        <h1 className="text-5xl font-bold tracking-tight mb-4">
          Social Reply Platform
        </h1>
        <p className="text-xl text-gray-600 dark:text-gray-300 mb-8">
          Connect your social accounts. Manage all your posts in one place.
          Auto-reply across Instagram, Facebook, TikTok, X, and Threads.
        </p>
        <div className="flex gap-4 justify-center">
          <Link
            href="/signup"
            className="px-6 py-3 bg-black text-white rounded-lg hover:bg-gray-800 transition"
          >
            Get started
          </Link>
          <Link
            href="/login"
            className="px-6 py-3 border border-gray-300 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-900 transition"
          >
            Log in
          </Link>
        </div>
      </div>
    </main>
  );
}
