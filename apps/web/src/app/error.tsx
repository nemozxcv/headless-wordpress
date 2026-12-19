
"use client";

export default function Error({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <main className="flex min-h-screen items-center justify-center bg-[#09090b] px-6 text-white">
      <div className="max-w-lg text-center">

        <p className="text-sm font-bold uppercase tracking-[0.3em] text-red-400">
          Application Error
        </p>

        <h1 className="mt-6 text-4xl font-bold">
          Something went wrong.
        </h1>

        <p className="mt-5 break-words text-sm leading-7 text-zinc-400">
          {error.message || "An unexpected error occurred."}
        </p>

        {error.digest && (
          <p className="mt-3 text-xs text-zinc-600">
            Error ID: {error.digest}
          </p>
        )}

        <button
          onClick={() => reset()}
          className="mt-9 rounded-full bg-white px-7 py-3 font-semibold text-black transition hover:bg-zinc-200"
        >
          Try again
        </button>

      </div>
    </main>
  );
}
