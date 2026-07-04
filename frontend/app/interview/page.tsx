"use client";

import { useState } from "react";
import { Loader2, Sparkles } from "lucide-react";
import Panel from "@/components/Panel";
import MarkdownView from "@/components/MarkdownView";
import { api } from "@/lib/api";
import { useAppStore } from "@/lib/store";

export default function InterviewPage() {
  const { resumeText, jdText } = useAppStore();
  const [result, setResult] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const ready = resumeText.trim() && jdText.trim();

  async function generate() {
    setLoading(true);
    setError("");
    try {
      const { result } = await api.interviewQuestions(resumeText, jdText);
      setResult(result);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Failed to generate questions.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="p-8 max-w-3xl mx-auto space-y-6">
      <header>
        <h1 className="font-display font-bold text-2xl text-ice">Interview Prep</h1>
        <p className="text-fog text-sm mt-1">10 likely questions, tailored to your resume and this role.</p>
      </header>

      {!ready && <Panel className="text-fog text-sm">Upload a resume and paste a job description on the Scan page first.</Panel>}

      {ready && (
        <button
          onClick={generate}
          disabled={loading}
          className="flex items-center gap-2 bg-mint text-ink font-semibold px-5 py-3 rounded-lg disabled:opacity-40 hover:brightness-110 transition"
        >
          {loading ? <Loader2 className="animate-spin" size={18} /> : <Sparkles size={18} />}
          {loading ? "Generating…" : result ? "Regenerate" : "Generate questions"}
        </button>
      )}

      {error && <p className="text-rose text-sm">{error}</p>}

      {result && (
        <Panel title="Likely interview questions">
          <MarkdownView content={result} />
        </Panel>
      )}
    </div>
  );
}
