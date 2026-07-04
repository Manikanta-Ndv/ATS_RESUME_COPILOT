"use client";

import { useRef, useState } from "react";
import { UploadCloud, CheckCircle2, Loader2 } from "lucide-react";
import { api } from "@/lib/api";
import { useAppStore } from "@/lib/store";

export default function UploadResume() {
  const inputRef = useRef<HTMLInputElement>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [fileName, setFileName] = useState("");
  const resumeText = useAppStore((s) => s.resumeText);
  const setResumeText = useAppStore((s) => s.setResumeText);

  async function handleFile(file: File) {
    setLoading(true);
    setError("");
    try {
      const { resume_text } = await api.parseResume(file);
      setResumeText(resume_text);
      setFileName(file.name);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Failed to parse resume.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div>
      <button
        type="button"
        onClick={() => inputRef.current?.click()}
        className="w-full border border-dashed border-line rounded-lg py-8 flex flex-col items-center gap-2 text-fog hover:border-signal hover:text-ice transition-colors"
      >
        {loading ? (
          <Loader2 className="animate-spin" size={22} />
        ) : resumeText ? (
          <CheckCircle2 className="text-mint" size={22} />
        ) : (
          <UploadCloud size={22} />
        )}
        <span className="text-sm">
          {loading ? "Reading resume…" : resumeText ? `${fileName || "Resume"} loaded` : "Upload resume (PDF, DOCX, or TXT)"}
        </span>
      </button>
      <input
        ref={inputRef}
        type="file"
        accept=".pdf,.docx,.txt"
        className="hidden"
        onChange={(e) => e.target.files?.[0] && handleFile(e.target.files[0])}
      />
      {error && <p className="text-rose text-xs mt-2">{error}</p>}
    </div>
  );
}
