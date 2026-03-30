"use client";

import { useState } from "react";

const ACCENT = "hsl(15, 70%, 55%)";

export default function Home() {
  const [libraries, setLibraries] = useState("");
  const [useCase, setUseCase] = useState("");
  const [output, setOutput] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [copied, setCopied] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!libraries.trim()) {
      setError("Please enter at least one library to compare.");
      return;
    }
    setLoading(true);
    setError("");
    setOutput("");
    setCopied(false);
    try {
      const res = await fetch("/api/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ libraries, useCase }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Generation failed");
      setOutput(data.output);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Unknown error");
    } finally {
      setLoading(false);
    }
  };

  const handleCopy = () => {
    navigator.clipboard.writeText(output);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-gray-900 via-gray-950 to-gray-900 text-gray-100">
      <header className="border-b border-gray-800 px-6 py-5">
        <div className="max-w-5xl mx-auto flex items-center gap-3">
          <div
            className="w-9 h-9 rounded-lg flex items-center justify-center text-white font-bold text-sm"
            style={{ background: ACCENT }}
          >
            LC
          </div>
          <div>
            <h1 className="text-lg font-semibold text-white">AI Library Comparison</h1>
            <p className="text-xs text-gray-400">Detailed comparison report generator</p>
          </div>
        </div>
      </header>

      <main className="max-w-5xl mx-auto px-6 py-10">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          <div>
            <h2 className="text-sm font-semibold text-gray-300 uppercase tracking-wider mb-4">
              Libraries to Compare
            </h2>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-xs text-gray-400 mb-1.5">
                  Libraries / Tools <span className="text-gray-600">(comma-separated)</span>
                </label>
                <input
                  type="text"
                  value={libraries}
                  onChange={(e) => setLibraries(e.target.value)}
                  placeholder="e.g., Prisma vs Drizzle, Redux vs Zustand, Next.js vs Nuxt"
                  className="w-full bg-gray-800/60 border border-gray-700 rounded-lg px-3.5 py-2.5 text-sm text-gray-100 placeholder-gray-500 focus:outline-none focus:border-gray-500 transition-colors"
                />
              </div>

              <div>
                <label className="block text-xs text-gray-400 mb-1.5">
                  Use Case / Context <span className="text-gray-600">(optional)</span>
                </label>
                <textarea
                  value={useCase}
                  onChange={(e) => setUseCase(e.target.value)}
                  placeholder={"Describe your use case...\n\nExamples:\n- Building a SaaS with PostgreSQL, need type-safe queries\n- Large team (10+ devs), need good DX and docs\n- Startup, need to ship fast, minimal boilerplate\n- Performance-critical real-time dashboard\n- E-commerce with complex inventory logic"}
                  rows={6}
                  className="w-full bg-gray-800/60 border border-gray-700 rounded-lg px-3.5 py-2.5 text-sm text-gray-100 placeholder-gray-500 focus:outline-none focus:border-gray-500 transition-colors resize-none"
                />
              </div>

              {error && (
                <div className="bg-red-900/20 border border-red-800/40 rounded-lg px-4 py-3 text-sm text-red-300">
                  {error}
                </div>
              )}

              <button
                type="submit"
                disabled={loading}
                className="w-full font-semibold py-3 rounded-lg text-sm text-white transition-all duration-200 hover:brightness-110 active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed"
                style={{ background: ACCENT }}
              >
                {loading ? (
                  <span className="flex items-center justify-center gap-2">
                    <svg className="animate-spin h-4 w-4 text-white" viewBox="0 0 24 24">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none" />
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                    </svg>
                    Generating Comparison...
                  </span>
                ) : (
                  "Generate Comparison"
                )}
              </button>
            </form>
          </div>

          <div>
            <h2 className="text-sm font-semibold text-gray-300 uppercase tracking-wider mb-4">
              Comparison Report
            </h2>
            <div className="bg-gray-800/40 border border-gray-700 rounded-xl overflow-hidden">
              {output ? (
                <div className="p-5 overflow-auto max-h-[600px]">
                  <pre className="text-sm text-gray-200 whitespace-pre-wrap font-mono leading-relaxed">
                    {output}
                  </pre>
                </div>
              ) : (
                <div className="flex flex-col items-center justify-center h-64 text-gray-500">
                  <svg className="w-12 h-12 mb-3 opacity-30" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
                  </svg>
                  <p className="text-sm">Comparison will appear here</p>
                </div>
              )}
            </div>

            {output && (
              <button
                onClick={handleCopy}
                className="mt-3 w-full border border-gray-700 text-gray-300 text-sm py-2 rounded-lg hover:bg-gray-800/60 transition-colors"
              >
                {copied ? "Copied!" : "Copy to Clipboard"}
              </button>
            )}
          </div>
        </div>

        <div className="mt-12 grid grid-cols-1 sm:grid-cols-3 gap-4">
          {[
            { icon: "⚖️", label: "Side-by-side", desc: "Feature matrix with checkmarks and ratings" },
            { icon: "📈", label: "Performance", desc: "Benchmarks and performance characteristics" },
            { icon: "🎯", label: "Use case verdict", desc: "Which library fits which scenario" },
          ].map(({ icon, label, desc }) => (
            <div key={label} className="bg-gray-800/30 border border-gray-800 rounded-xl p-4">
              <div className="text-2xl mb-2">{icon}</div>
              <div className="text-sm font-medium text-gray-200">{label}</div>
              <div className="text-xs text-gray-500 mt-0.5">{desc}</div>
            </div>
          ))}
        </div>
      </main>
    </div>
  );
}
