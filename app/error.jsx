'use client';
export default function Error({ error, reset }) {
  return (
    <div className="max-w-xl mx-auto px-4 py-24 text-center">
      <h2 className="text-3xl font-extrabold mb-3 text-red-500">Something went wrong!</h2>
      <button onClick={reset} className="px-6 py-3 rounded-full bg-brand-dark text-white font-extrabold shadow-lg hover:scale-105 transition-transform">Try Again</button>
    </div>
  );
}
