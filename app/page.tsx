"use client";
import React, { useState } from "react";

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
    <div className="bg-white rounded-2xl p-6 flex flex-col gap-3 animate-pulse shadow-sm border border-gray-100">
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
      <div className="bg-white rounded-2xl p-6 animate-pulse flex flex-col gap-3 shadow-sm border border-gray-100">
        <div className="flex items-center gap-2">
          <div className="h-5 w-16 bg-gray-100 rounded-full" />
          <div className="h-4 w-24 bg-gray-100 rounded-full" />
        </div>
        <div className="h-5 w-full bg-gray-100 rounded-full" />
        <div className="h-4 w-2/3 bg-gray-100 rounded-full" />
        <div className="h-3 w-32 bg-gray-100 rounded-full" />
      </div>
      <SkeletonCard />
      <SkeletonCard />
      <SkeletonCard />
    </div>
  );
}

function parseBullets(text: string): string[] {
  return text
    .split(/•|\n/)
    .map((s) => s.trim())
    .filter(Boolean);
}

function renderInline(str: string): React.ReactNode[] {
  const result: React.ReactNode[] = [];
  const regex = /\*\*(.+?)\*\*|`(.+?)`/g;
  let last = 0;
  let match;
  while ((match = regex.exec(str)) !== null) {
    if (match.index > last) {
      result.push(str.slice(last, match.index));
    }
    if (match[1] !== undefined) {
      result.push(
        <strong key={match.index} className="text-gray-700 font-medium">
          {match[1]}
        </strong>
      );
    } else if (match[2] !== undefined) {
      result.push(
        <code key={match.index} className="text-gray-700 font-medium bg-gray-100 px-1 py-0.5 rounded text-xs">
          {match[2]}
        </code>
      );
    }
    last = match.index + match[0].length;
  }
  if (last < str.length) {
    result.push(str.slice(last));
  }
  return result;
}

function renderDetail(text: string) {
  const bullets = parseBullets(text);

  if (bullets.length <= 1) {
    return (
      <p className="text-sm text-gray-500 leading-relaxed">
        {renderInline(text)}
      </p>
    );
  }

  return (
    <ul className="space-y-2.5">
      {bullets.map((bullet, i) => (
        <li key={i} className="flex gap-2.5 text-sm text-gray-500 leading-relaxed">
          <span className="mt-2 w-1.5 h-1.5 rounded-full bg-gray-300 shrink-0" />
          <span className="flex-1 min-w-0">
            {renderInline(bullet)}
          </span>
        </li>
      ))}
    </ul>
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
      className="text-gray-300 hover:text-gray-500 transition-colors"
      title="Copy to clipboard"
    >
      {copied ? (
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" className="text-green-500">
          <polyline points="20 6 9 17 4 12" />
        </svg>
      ) : (
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <rect x="9" y="9" width="13" height="13" rx="2" ry="2" />
          <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1" />
        </svg>
      )}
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

  const colorMap: Record<string, { border: string; accent: string; label: string }> = {
    blue: {
      border: "border-gray-100",
      accent: "border-l-blue-400",
      label: "text-blue-500",
    },
    amber: {
      border: "border-gray-100",
      accent: "border-l-amber-400",
      label: "text-amber-500",
    },
    green: {
      border: "border-gray-100",
      accent: "border-l-green-400",
      label: "text-green-500",
    },
  };

  const riskColors: Record<string, string> = {
    HIGH: "bg-red-50 text-red-600",
    MEDIUM: "bg-amber-50 text-amber-600",
    LOW: "bg-green-50 text-green-600",
  };

  const c = colorMap[color];

  const copyText = `${label}\n\n${short}\n\n${parseBullets(detail)
    .map((s) => `• ${s}`)
    .join("\n")}`;

  return (
    <div className={`bg-white rounded-2xl shadow-sm border ${c.border} border-l-4 ${c.accent} overflow-hidden`}>
      <div className="px-6 py-5 flex flex-col gap-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <p className={`text-xs font-semibold uppercase tracking-widest ${c.label}`}>
              {label}
            </p>
            {risk && (
              <span className={`text-xs font-medium px-2 py-0.5 rounded-full ${riskColors[risk] || "bg-gray-100 text-gray-600"}`}>
                {risk} risk
              </span>
            )}
          </div>
          <CopyButton text={copyText} />
        </div>

        <p className="text-gray-800 text-sm leading-relaxed">{short}</p>

        <button
          onClick={() => setOpen(!open)}
          className="flex items-center gap-1.5 text-xs text-gray-400 hover:text-gray-600 transition-colors self-start"
        >
          <svg
            width="12"
            height="12"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.5"
            strokeLinecap="round"
            strokeLinejoin="round"
            className={`transition-transform duration-200 ${open ? "rotate-180" : ""}`}
          >
            <polyline points="6 9 12 15 18 9" />
          </svg>
          {open ? "Hide details" : "Show details"}
        </button>

        {open && (
          <div className="border-t border-gray-50 pt-4 w-full overflow-hidden">
            {renderDetail(detail)}
          </div>
        )}
      </div>
    </div>
  );
}

export default function Home() {
  const [url, setUrl] = useState("");
  const [result, setResult] = useState<any>(null);
  const [loading, setLoading] = useState(false);
  const [loadingText, setLoadingText] = useState("Pulling PR...");
  const [error, setError] = useState<string | null>(null);
  const [webhookUrl, setWebhookUrl] = useState("");
  const [slackStatus, setSlackStatus] = useState<"idle" | "sending" | "sent" | "error">("idle");

  const handleSubmit = async (submitUrl?: string) => {
    const targetUrl = submitUrl || url;
    if (!targetUrl) return;
    setLoading(true);
    setError(null);
    setResult(null);
    setSlackStatus("idle");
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

  const handleSlack = async () => {
    if (!webhookUrl || !result) return;
    setSlackStatus("sending");

    try {
      const response = await fetch("/api/slack", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          webhookUrl,
          prTitle: result.prTitle,
          repo: result.repo,
          prAuthor: result.prAuthor,
          changeType: result.changeType,
          prSummary: result.prSummary,
          whatChangedShort: result.whatChangedShort,
          whatCouldBreakShort: result.whatCouldBreakShort,
          whatToReviewShort: result.whatToReviewShort,
          riskLevel: result.riskLevel,
          prUrl: url || EXAMPLE_PR,
        }),
      });

      const data = await response.json();
      if (data.error) {
        setSlackStatus("error");
      } else {
        setSlackStatus("sent");
        setTimeout(() => setSlackStatus("idle"), 3000);
      }
    } catch {
      setSlackStatus("error");
    }
  };

  return (
    <main className="min-h-screen bg-gray-50 py-20 px-4" style={{ fontFamily: "'Inter', system-ui, sans-serif" }}>
      <div className="max-w-2xl mx-auto">
        <div className="mb-12">
          <div className="flex items-center gap-2 mb-4">
            <div className="w-7 h-7 rounded-lg bg-gray-900 flex items-center justify-center">
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                <polyline points="16 18 22 12 16 6" />
                <polyline points="8 6 2 12 8 18" />
              </svg>
            </div>
            <span className="text-sm font-semibold text-gray-900 tracking-tight">PR Explainer</span>
          </div>
          <h1 className="text-4xl font-bold text-gray-900 mb-3 tracking-tight leading-tight">
            Understand any PR<br />in seconds
          </h1>
          <p className="text-gray-500 text-lg leading-relaxed">
            Paste a public GitHub PR URL and get an instant breakdown — what changed, what could break, and what to review before merging.
          </p>
        </div>

        <div className="flex gap-3 mb-2">
          <input
            type="text"
            value={url}
            onChange={(e) => setUrl(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && handleSubmit()}
            placeholder="https://github.com/owner/repo/pull/123"
            className="flex-1 px-4 py-3.5 rounded-xl border border-gray-200 bg-white text-gray-900 text-sm focus:outline-none focus:ring-2 focus:ring-gray-900 focus:border-transparent placeholder-gray-400 shadow-sm"
          />
          <button
            onClick={() => handleSubmit()}
            disabled={loading || !url}
            className="px-6 py-3.5 bg-gray-900 text-white text-sm font-medium rounded-xl hover:bg-gray-700 disabled:opacity-40 disabled:cursor-not-allowed transition-colors min-w-[150px] text-center shadow-sm"
          >
            {loading ? loadingText : "Explain →"}
          </button>
        </div>

        <p className="text-xs text-gray-400 mb-12">
          No PR handy?{" "}
          <button
            onClick={handleExample}
            disabled={loading}
            className="text-gray-500 underline underline-offset-2 hover:text-gray-700 transition-colors disabled:opacity-40"
          >
            Try an example
          </button>
        </p>

        {error && (
          <div className="bg-red-50 border border-red-100 text-red-600 text-sm px-4 py-3 rounded-xl mb-6">
            {error}
          </div>
        )}

        {loading && <Skeleton />}

        {result && !loading && (
          <div className="space-y-4">
            <div className="bg-white rounded-2xl shadow-sm border border-gray-100 px-6 py-5">
              <div className="flex items-center gap-2 mb-3">
                <span className={`text-xs font-semibold px-2.5 py-1 rounded-full ${badges[result.changeType] || "bg-gray-100 text-gray-600"}`}>
                  {result.changeType}
                </span>
                <span className="text-gray-400 text-xs font-medium">{result.repo}</span>
              </div>
              <p className="text-gray-900 font-semibold text-base mb-1.5 leading-snug">{result.prTitle}</p>
              <p className="text-gray-500 text-sm leading-relaxed">{result.prSummary}</p>
              <div className="flex items-center gap-3 mt-3 pt-3 border-t border-gray-50">
                <span className="text-gray-400 text-xs">by {result.prAuthor}</span>
                <span className="text-gray-200">·</span>
                <span className="text-gray-400 text-xs">{result.filesChanged} files</span>
                <span className="text-gray-200">·</span>
                <span className="text-green-500 text-xs font-medium">+{result.additions}</span>
                <span className="text-red-400 text-xs font-medium">−{result.deletions}</span>
              </div>
            </div>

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

            <div className="bg-white rounded-2xl shadow-sm border border-gray-100 px-6 py-5">
              <p className="text-xs font-semibold uppercase tracking-widest text-gray-400 mb-3">
                Send to Slack
              </p>
              <div className="flex gap-3">
                <input
                  type="text"
                  value={webhookUrl}
                  onChange={(e) => setWebhookUrl(e.target.value)}
                  placeholder="https://hooks.slack.com/services/..."
                  className="flex-1 px-4 py-2.5 rounded-xl border border-gray-200 bg-gray-50 text-gray-900 text-sm focus:outline-none focus:ring-2 focus:ring-gray-900 focus:border-transparent placeholder-gray-400"
                />
                <button
                  onClick={handleSlack}
                  disabled={!webhookUrl || slackStatus === "sending"}
                  className="px-4 py-2.5 bg-gray-900 text-white text-sm font-medium rounded-xl hover:bg-gray-700 disabled:opacity-40 disabled:cursor-not-allowed transition-colors whitespace-nowrap"
                >
                  {slackStatus === "sending" ? "Sending..." :
                   slackStatus === "sent" ? "Sent ✓" :
                   slackStatus === "error" ? "Failed — retry" :
                   "Send"}
                </button>
              </div>
              <p className="text-xs text-gray-400 mt-2">
                Paste your Slack incoming webhook URL to share this analysis with your team.
              </p>
            </div>
          </div>
        )}
      </div>
    </main>
  );
}