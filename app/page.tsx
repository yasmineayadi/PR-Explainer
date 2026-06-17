"use client";
import { useState } from "react";

export default function Home() {
  const [url, setUrl] = useState("");
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const handleSubmit = async () => {
    if (!url) return;
    setLoading(true);
    setError(null);
    setResult(null);

    try {
      const response = await fetch("/api/explain", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ prUrl: url }),
      });

      const data = await response.json();

      if (data.error) {
        setError(data.error);
      } else {
        setResult(data);
      }
    } catch (err) {
      setError("Something went wrong. Try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="min-h-screen bg-gray-50 py-16 px-4">
      <div className="max-w-2xl mx-auto">
        <div className="mb-10">
          <h1 className="text-3xl font-semibold text-gray-900 mb-2">
            PR Explainer
          </h1>
          <p className="text-gray-500 text-base">
            Paste a public GitHub PR URL and get a plain-English breakdown in seconds.
          </p>
        </div>

        <div className="flex gap-3 mb-10">
          <input
            type="text"
            value={url}
            onChange={(e) => setUrl(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && handleSubmit()}
            placeholder="https://github.com/owner/repo/pull/123"
            className="flex-1 px-4 py-3 rounded-lg border border-gray-200 bg-white text-gray-900 text-sm focus:outline-none focus:ring-2 focus:ring-gray-300 placeholder-gray-400"
          />
          <button
            onClick={handleSubmit}
            disabled={loading || !url}
            className="px-5 py-3 bg-gray-900 text-white text-sm rounded-lg hover:bg-gray-700 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
          >
            {loading ? "Analyzing..." : "Explain"}
          </button>
        </div>

        {error && (
          <div className="bg-red-50 border border-red-100 text-red-600 text-sm px-4 py-3 rounded-lg mb-6">
            {error}
          </div>
        )}

        {result && (
          <div className="space-y-4">
            <div className="bg-white border border-gray-100 rounded-lg px-5 py-4">
              <p className="text-xs font-medium text-gray-400 uppercase tracking-wide mb-1">
                PR
              </p>
              <p className="text-gray-900 font-medium">{result.prTitle}</p>
              <p className="text-gray-400 text-sm mt-1">
                by {result.prAuthor} · {result.filesChanged} files · +{result.additions} -{result.deletions}
              </p>
            </div>

            <div className="bg-white border border-gray-100 rounded-lg px-5 py-4">
              <p className="text-xs font-medium text-blue-500 uppercase tracking-wide mb-2">
                What changed
              </p>
              <p className="text-gray-800 text-sm leading-relaxed">
                {result.whatChanged}
              </p>
            </div>

            <div className="bg-white border border-gray-100 rounded-lg px-5 py-4">
              <p className="text-xs font-medium text-amber-500 uppercase tracking-wide mb-2">
                What could break
              </p>
              <p className="text-gray-800 text-sm leading-relaxed">
                {result.whatCouldBreak}
              </p>
            </div>

            <div className="bg-white border border-gray-100 rounded-lg px-5 py-4">
              <p className="text-xs font-medium text-green-500 uppercase tracking-wide mb-2">
                What to review
              </p>
              <p className="text-gray-800 text-sm leading-relaxed">
                {result.whatToReview}
              </p>
            </div>
          </div>
        )}
      </div>
    </main>
  );
}