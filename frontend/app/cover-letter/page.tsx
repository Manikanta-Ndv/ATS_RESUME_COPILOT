"use client";

import { useState } from "react";
import { Loader2, Sparkles, Download } from "lucide-react";
import Panel from "@/components/Panel";
import MarkdownView from "@/components/MarkdownView";
import { api } from "@/lib/api";
import { useAppStore } from "@/lib/store";

export default function CoverLetterPage() {
  const { resumeText, jdText } = useAppStore();
  const [result, setResult] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const ready = resumeText.trim() && jdText.trim();

  async function generate() {
    setLoading(true);
    setError("");
    try {
      const { result } = await api.coverLetter(resumeText, jdText);
      setResult(result);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Failed to generate cover letter.");
    } finally {
      setLoading(false);
    }
  }

  function download() {
    const blob = new Blob([result], { type: "text/plain" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "cover_letter.txt";
    a.click();
    URL.revokeObjectURL(url);
  }

  return (
    <div className="p-8 max-w-3xl mx-auto space-y-6">
      <header>
        <h1 className="font-display font-bold text-2xl text-ice">Cover Letter</h1>
        <p className="text-fog text-sm mt-1">Generated from your resume and the job description on the Scan page.</p>
      </header>

      {!ready && <Panel className="text-fog text-sm">Upload a resume and paste a job description on the Scan page first.</Panel>}

      {ready && (
        <button
          onClick={generate}
          disabled={loading}
          className="flex items-center gap-2 bg-mint text-ink font-semibold px-5 py-3 rounded-lg disabled:opacity-40 hover:brightness-110 transition"
        >
          {loading ? <Loader2 className="animate-spin" size={18} /> : <Sparkles size={18} />}
          {loading ? "Writing…" : result ? "Regenerate" : "Generate cover letter"}
        </button>
      )}

      {error && <p className="text-rose text-sm">{error}</p>}

      {result && (
        <Panel title="Your cover letter">
          <MarkdownView content={result} />
          <button
            onClick={download}
            className="mt-4 flex items-center gap-2 text-sm text-signal hover:underline"
          >
            <Download size={14} /> Download as .txt
          </button>
        </Panel>
      )}
    </div>
  );
}
