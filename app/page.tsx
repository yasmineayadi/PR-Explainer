"use client";
import { useState } from "react";

const badges: Record<string, string> = {
  "Doc fix": "bg-gray-100 text-gray-600",
  "Bug fix": "bg-red-50 text-red-600",
  "New feature": "bg-blue-50 text-blue-600",
  "Refactor": "bg-purple-50 text-purple-600",
  "Performance": "bg-orange-50 text-orange-600",
  "Security": "bg-red-100 text-red-700",
  "Test": "bg-green-50 text-green-600",
  "Dependency update": "bg-yellow-50 text-yellow-600",
};

const EXAMPLE_PR = "https://github.com/facebook/react/pull/32792";

function SkeletonCard() {
  return (
    <div className="bg-white border border-gray-100 rounded-xl px-5 py-4 flex flex-col gap-3 animate-pulse">
      <div className="h-3 w-24 bg-gray-100 rounded-full" />
      <div className="h-4 w-full bg-gray-100 rounded-full" />
      <div className="h-4 w-3/4 bg-gray-100 rounded-full" />
      <div className="h-3 w-16 bg-gray-100 rounded-full mt-1" />
    </div>
  );
}

function Skeleton() {
  return (
    <div className="space-y-4">
      <div className="bg-white border border-gray-100 rounded-xl px-5 py-4 animate-pulse flex flex-col gap-3">
        <div className="flex items-center gap-2">
          <div className="h-5 w-16 bg-gray-100 rounded-full" />
          <div className="h-4 w-24 bg-gray-100 rounded-full" />
        </div>
        <div className="h-4 w-full bg-gray-100 rounded-full" />
        <div className="h-4 w-2/3 bg-gray-100 rounded-full" />
        <div className="h-3 w-32 bg-gray-100 rounded-full" />
      </div>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <SkeletonCard />
        <SkeletonCard />
        <SkeletonCard />
      </div>
    </div>
  );
}

function CopyButton({ text }: { text: string }) {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    await navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <button
      onClick={handleCopy}
      className="text-xs text-gray-300 hover:text-gray-500 transition-colors"
      title="Copy to clipboard"
    >
      {copied ? "Copied ✓" : "Copy"}
    </button>
  );
}

function AnalysisCard({ color, label, short, detail, risk }: {
  color: string;
  label: string;
  short: string;
  detail: string;
  risk?: string;
}) {
  const [open, setOpen] = useState(false);

  const colors: Record<string, { border: string; label: string; button: string }> = {
    blue: {
      border: "border-blue-100",
      label: "text-blue-500",
      button: "text-blue-400 hover:text-blue-600",
    },
    amber: {
      border: "border-amber-100",
      label: "text-amber-500",
      button: "text-amber-400 hover:text-amber-600",
    },
    green: {
      border: "border-green-100",
      label: "text-green-500",
      button: "text-green-400 hover:text-green-600",
    },
  };

  const c = colors[color];
  const copyText = open ? `${short}\n\n${detail}` : short;

  return (
    <div className={`bg-white border ${c.border} rounded-xl px-5 py-4 flex flex-col gap-2`}>
      <div className="flex items-center justify-between">
        <p className={`text-xs font-medium uppercase tracking-wide ${c.label}`}>
          {label}
        </p>
        <div className="flex items-center gap-2">
          {risk && (
            <span className={`text-xs font-medium px-2 py-0.5 rounded-full ${
              risk === "HIGH" ? "bg-red-50 text-red-600" :
              risk === "MEDIUM" ? "bg-amber-50 text-amber-600" :
              "bg-green-50 text-green-600"
            }`}>
              {risk}
            </span>
          )}
          <CopyButton text={copyText} />
        </div>
      </div>
      <p className="text-gray-800 text-sm leading-relaxed">{short}</p>
      {open && (
        <p className="text-gray-500 text-sm leading-relaxed border-t border-gray-50 pt-2 mt-1">
          {detail}
        </p>
      )}
      <button
        onClick={() => setOpen(!open)}
        className={`text-xs ${c.button} text-left mt-1 transition-colors`}
      >
        {open ? "Show less ↑" : "See details ↓"}
      </button>
    </div>
  );
}

export default function Home() {
  const [url, setUrl] = useState("");
  const [result, setResult] = useState<any>(null);
  const [loading, setLoading] = useState(false);
  const [loadingText, setLoadingText] = useState("Pulling PR...");
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (submitUrl?: string) => {
    const targetUrl = submitUrl || url;
    if (!targetUrl) return;
    setLoading(true);
    setError(null);
    setResult(null);
    setLoadingText("Pulling PR...");

    const t1 = setTimeout(() => {
      setLoadingText("Analyzing diff...");
      const t2 = setTimeout(() => {
        setLoadingText("Summarizing...");
      }, 3000);
      (window as any)._t2 = t2;
    }, 3000);

    try {
      const response = await fetch("/api/explain", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ prUrl: targetUrl }),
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
      clearTimeout(t1);
      clearTimeout((window as any)._t2);
      setLoading(false);
    }
  };

  const handleExample = () => {
    setUrl(EXAMPLE_PR);
    handleSubmit(EXAMPLE_PR);
  };

  return (
    <main className="min-h-screen bg-gray-50 py-16 px-4">
      <div className="max-w-3xl mx-auto">
        <div className="mb-10">
          <h1 className="text-3xl font-semibold text-gray-900 mb-2">
            PR Explainer
          </h1>
          <p className="text-gray-500 text-base">
            Paste a public GitHub PR URL and get a plain-English breakdown instantly.
          </p>
        </div>

        <div className="flex gap-3 mb-2">
          <input
            type="text"
            value={url}
            onChange={(e) => setUrl(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && handleSubmit()}
            placeholder="https://github.com/owner/repo/pull/123"
            className="flex-1 px-4 py-3 rounded-lg border border-gray-200 bg-white text-gray-900 text-sm focus:outline-none focus:ring-2 focus:ring-gray-300 placeholder-gray-400"
          />
          <button
            onClick={() => handleSubmit()}
            disabled={loading || !url}
            className="px-5 py-3 bg-gray-900 text-white text-sm rounded-lg hover:bg-gray-700 disabled:opacity-40 disabled:cursor-not-allowed transition-colors min-w-[140px] text-center"
          >
            {loading ? loadingText : "Explain"}
          </button>
        </div>

        <p className="text-xs text-gray-400 mb-10">
          No PR handy?{" "}
          <button
            onClick={handleExample}
            disabled={loading}
            className="text-gray-500 underline hover:text-gray-700 transition-colors disabled:opacity-40"
          >
            Try an example
          </button>
        </p>

        {error && (
          <div className="bg-red-50 border border-red-100 text-red-600 text-sm px-4 py-3 rounded-lg mb-6">
            {error}
          </div>
        )}

        {loading && <Skeleton />}

        {result && !loading && (
          <div className="space-y-4">
            <div className="bg-white border border-gray-100 rounded-xl px-5 py-4">
              <div className="flex items-center gap-2 mb-2">
                <span className={`text-xs font-medium px-2 py-0.5 rounded-full ${badges[result.changeType] || "bg-gray-100 text-gray-600"}`}>
                  {result.changeType}
                </span>
                <span className="text-gray-400 text-xs">{result.repo}</span>
              </div>
              <p className="text-gray-900 font-medium text-sm mb-1">{result.prTitle}</p>
              <p className="text-gray-500 text-sm leading-relaxed">{result.prSummary}</p>
              <p className="text-gray-400 text-xs mt-2">
                by {result.prAuthor} · {result.filesChanged} files · +{result.additions} −{result.deletions}
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <AnalysisCard
                color="blue"
                label="What changed"
                short={result.whatChangedShort}
                detail={result.whatChangedDetail}
              />
              <AnalysisCard
                color="amber"
                label="What could break"
                short={result.whatCouldBreakShort}
                detail={result.whatCouldBreakDetail}
                risk={result.riskLevel}
              />
              <AnalysisCard
                color="green"
                label="What to review"
                short={result.whatToReviewShort}
                detail={result.whatToReviewDetail}
              />
            </div>
          </div>
        )}
      </div>
    </main>
  );
}