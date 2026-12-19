
export default function Loading() {
  return (
    <main className="flex min-h-screen items-center justify-center bg-[#09090b] text-white">
      <div className="text-center">
        <div className="mx-auto h-8 w-8 animate-spin rounded-full border-2 border-zinc-700 border-t-blue-400" />
        <p className="mt-5 text-sm text-zinc-400">
          Loading WordPress content...
        </p>
      </div>
    </main>
  );
}
