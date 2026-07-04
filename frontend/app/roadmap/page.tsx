"use client";

import { useState } from "react";
import { Loader2, Sparkles } from "lucide-react";
import Panel from "@/components/Panel";
import MarkdownView from "@/components/MarkdownView";
import { api } from "@/lib/api";
import { useAppStore } from "@/lib/store";

export default function RoadmapPage() {
  const atsResult = useAppStore((s) => s.atsResult);
  const [result, setResult] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const missing = atsResult?.missing_skills ?? [];

  async function generate() {
    setLoading(true);
    setError("");
    try {
      const { result } = await api.roadmap(missing);
      setResult(result);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Failed to generate roadmap.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="p-8 max-w-3xl mx-auto space-y-6">
      <header>
        <h1 className="font-display font-bold text-2xl text-ice">Learning Roadmap</h1>
        <p className="text-fog text-sm mt-1">A 30-day plan to close the skill gaps found in your scan.</p>
      </header>

      {!atsResult && <Panel className="text-fog text-sm">Run a scan on the Scan page first so we know what skills are missing.</Panel>}

      {atsResult && (
        <Panel title="Missing skills">
          <div className="flex flex-wrap gap-2">
            {missing.map((s) => (
              <span key={s} className="text-xs font-mono px-2 py-1 rounded bg-rose/10 text-rose border border-rose/30">
                {s}
              </span>
            ))}
            {missing.length === 0 && <span className="text-fog text-sm">No missing skills - you're fully matched!</span>}
          </div>
        </Panel>
      )}

      {atsResult && missing.length > 0 && (
        <button
          onClick={generate}
          disabled={loading}
          className="flex items-center gap-2 bg-mint text-ink font-semibold px-5 py-3 rounded-lg disabled:opacity-40 hover:brightness-110 transition"
        >
          {loading ? <Loader2 className="animate-spin" size={18} /> : <Sparkles size={18} />}
          {loading ? "Building plan…" : result ? "Regenerate" : "Generate roadmap"}
        </button>
      )}

      {error && <p className="text-rose text-sm">{error}</p>}

      {result && (
        <Panel title="Your 30-day plan">
          <MarkdownView content={result} />
        </Panel>
      )}
    </div>
  );
}
