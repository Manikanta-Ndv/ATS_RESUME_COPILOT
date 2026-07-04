"use client";

import { useState } from "react";
import { ScanLine, Loader2, CheckCircle2, XCircle, AlertTriangle } from "lucide-react";
import Panel from "@/components/Panel";
import UploadResume from "@/components/UploadResume";
import ScoreMeter from "@/components/ScoreMeter";
import ScoreRadar from "@/components/ScoreRadar";
import ScanScoreHeader from "@/components/ScanScoreHeader";
import { api } from "@/lib/api";
import { useAppStore } from "@/lib/store";

export default function DashboardPage() {
  const { resumeText, jdText, setJdText, atsResult, setAtsResult } = useAppStore();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const canScan = resumeText.trim().length > 0 && jdText.trim().length > 0;

  async function runScan() {
    setLoading(true);
    setError("");
    try {
      const result = await api.analyzeATS(resumeText, jdText);
      setAtsResult(result);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Scan failed.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="p-8 max-w-5xl mx-auto space-y-6">
      <header>
        <h1 className="font-display font-bold text-2xl text-ice">Resume Scanner</h1>
        <p className="text-fog text-sm mt-1">
          Upload your resume and a job description to see exactly what an ATS sees.
        </p>
      </header>

      <div className="grid grid-cols-2 gap-4">
        <Panel eyebrow="Step 1" title="Your resume">
          <UploadResume />
        </Panel>
        <Panel eyebrow="Step 2" title="Job description">
          <textarea
            value={jdText}
            onChange={(e) => setJdText(e.target.value)}
            placeholder="Paste the full job description here…"
            className="w-full h-32 bg-panel2 border border-line rounded-lg p-3 text-sm text-ice placeholder:text-fog resize-none focus:border-signal outline-none"
          />
        </Panel>
      </div>

      <button
        onClick={runScan}
        disabled={!canScan || loading}
        className="flex items-center gap-2 bg-mint text-ink font-semibold px-5 py-3 rounded-lg disabled:opacity-30 disabled:cursor-not-allowed hover:brightness-110 transition"
      >
        {loading ? <Loader2 className="animate-spin" size={18} /> : <ScanLine size={18} />}
        {loading ? "Scanning…" : "Run ATS scan"}
      </button>

      {error && <p className="text-rose text-sm">{error}</p>}

      {atsResult && (
        <div className="space-y-6">
          <ScanScoreHeader score={atsResult.ats_score} />

          <div className="grid grid-cols-2 gap-4">
            <Panel title="Score breakdown">
              <div className="space-y-4">
                <ScoreMeter label="Keyword match" value={atsResult.keyword_score} />
                <ScoreMeter label="Semantic fit" value={Math.round(atsResult.semantic_score)} />
                <ScoreMeter label="Experience" value={atsResult.experience_score} />
                <ScoreMeter label="Education" value={atsResult.education_score} />
                <ScoreMeter label="Format" value={atsResult.format_score} />
              </div>
            </Panel>
            <Panel title="Shape of the match">
              <ScoreRadar result={atsResult} />
            </Panel>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <Panel title="Experience & education">
              <p className="text-sm text-fog mb-3">{atsResult.experience_msg}</p>
              <p className="text-sm text-fog">{atsResult.education_msg}</p>
            </Panel>
            <Panel title="Format check">
              <ul className="space-y-2">
                {atsResult.format_issues.map((issue, i) => (
                  <li key={i} className="flex items-start gap-2 text-sm">
                    {issue.toLowerCase().includes("good") ? (
                      <CheckCircle2 size={16} className="text-mint mt-0.5 shrink-0" />
                    ) : (
                      <XCircle size={16} className="text-rose mt-0.5 shrink-0" />
                    )}
                    <span className="text-fog">{issue}</span>
                  </li>
                ))}
              </ul>
              {atsResult.format_suggestions.length > 0 && (
                <div className="mt-4 pt-4 border-t border-line space-y-2">
                  {atsResult.format_suggestions.map((s, i) => (
                    <div key={i} className="flex items-start gap-2 text-sm">
                      <AlertTriangle size={14} className="text-amber mt-0.5 shrink-0" />
                      <span className="text-fog">{s}</span>
                    </div>
                  ))}
                </div>
              )}
            </Panel>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <Panel title={`Matched skills (${atsResult.matched_skills.length})`}>
              <div className="flex flex-wrap gap-2">
                {atsResult.matched_skills.map((s) => (
                  <span key={s} className="text-xs font-mono px-2 py-1 rounded bg-mint/10 text-mint border border-mint/30">
                    {s}
                  </span>
                ))}
                {atsResult.matched_skills.length === 0 && <span className="text-fog text-sm">None matched.</span>}
              </div>
            </Panel>
            <Panel title={`Missing skills (${atsResult.missing_skills.length})`}>
              <div className="flex flex-wrap gap-2">
                {atsResult.missing_skills.map((s) => (
                  <span key={s} className="text-xs font-mono px-2 py-1 rounded bg-rose/10 text-rose border border-rose/30">
                    {s}
                  </span>
                ))}
                {atsResult.missing_skills.length === 0 && <span className="text-fog text-sm">Nothing missing 🎉</span>}
              </div>
            </Panel>
          </div>
        </div>
      )}

      {!atsResult && !loading && (
        <Panel className="text-center py-12">
          <p className="text-fog text-sm">
            Upload a resume and paste a job description, then run the scan to see your breakdown here.
          </p>
        </Panel>
      )}
    </div>
  );
}
