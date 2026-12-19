
import Link from "next/link";

export default function NotFound() {
  return (
    <main className="flex min-h-screen items-center justify-center bg-[#09090b] px-6 text-white">
      <div className="max-w-lg text-center">

        <p className="text-sm font-bold uppercase tracking-[0.3em] text-blue-400">
          HeadlessWP
        </p>

        <h1 className="mt-8 text-8xl font-bold tracking-tight">
          404
        </h1>

        <h2 className="mt-6 text-2xl font-semibold">
          Page not found
        </h2>

        <p className="mt-4 leading-7 text-zinc-400">
          The requested WordPress content could not be found
          or is no longer published.
        </p>

        <Link
          href="/"
          className="mt-9 inline-flex rounded-full bg-white px-7 py-3 font-semibold text-black transition hover:bg-zinc-200"
        >
          Back to homepage
        </Link>

      </div>
    </main>
  );
}
