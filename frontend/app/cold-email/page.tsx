"use client";

import { useRef, useState } from "react";
import { Loader2, Eye, Send, Upload, ShieldAlert } from "lucide-react";
import Panel from "@/components/Panel";
import { api } from "@/lib/api";
import { useAppStore } from "@/lib/store";

export default function ColdEmailPage() {
  const { profile, setProfile } = useAppStore();
  const [recruitersFile, setRecruitersFile] = useState<File | null>(null);
  const [resumeFile, setResumeFile] = useState<File | null>(null);
  const [recruiterCount, setRecruiterCount] = useState<number | null>(null);
  const [preview, setPreview] = useState("");
  const [senderEmail, setSenderEmail] = useState("");
  const [appPassword, setAppPassword] = useState("");
  const [delay, setDelay] = useState(30);
  const [sending, setSending] = useState(false);
  const [results, setResults] = useState<{ hr_name: string; company: string; email: string; status: string }[]>([]);
  const [error, setError] = useState("");
  const recruitersInputRef = useRef<HTMLInputElement>(null);
  const resumeInputRef = useRef<HTMLInputElement>(null);

  async function handleRecruitersUpload(file: File) {
    setRecruitersFile(file);
    setError("");
    try {
      const { count } = await api.uploadRecruiters(file);
      setRecruiterCount(count);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Failed to read recruiter file.");
    }
  }

  async function handlePreview() {
    try {
      const { preview } = await api.previewColdEmail("Hiring Manager", "Example Corp", [], profile);
      setPreview(preview);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Failed to build preview.");
    }
  }

  async function handleSend() {
    if (!recruitersFile || !resumeFile) {
      setError("Upload both a recruiter list and your resume first.");
      return;
    }
    setSending(true);
    setError("");
    try {
      const { results } = await api.sendColdEmails({
        sender_email: senderEmail,
        app_password: appPassword,
        delay_seconds: delay,
        resume_skills: [],
        profile,
        recruitersFile,
        resumeFile,
      });
      setResults(results);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Sending failed.");
    } finally {
      setSending(false);
    }
  }

  return (
    <div className="p-8 max-w-3xl mx-auto space-y-6">
      <header>
        <h1 className="font-display font-bold text-2xl text-ice">Outreach</h1>
        <p className="text-fog text-sm mt-1">Send a personalized email + your resume to a list of recruiters.</p>
      </header>

      <Panel className="flex items-start gap-3 border-amber/40">
        <ShieldAlert size={18} className="text-amber shrink-0 mt-0.5" />
        <p className="text-xs text-fog">
          This uses your own Gmail account and an{" "}
          <a
            className="text-signal underline"
            href="https://support.google.com/accounts/answer/185833"
            target="_blank"
            rel="noreferrer"
          >
            App Password
          </a>{" "}
          (not your normal password) - never shared with anyone but sent directly to Gmail's servers from your browser session.
          Use this thoughtfully and only email people who'd reasonably expect a job outreach message.
        </p>
      </Panel>

      <Panel title="Your profile" eyebrow="Used in every email">
        <div className="grid grid-cols-2 gap-3">
          <input
            placeholder="Full name"
            value={profile.full_name}
            onChange={(e) => setProfile({ full_name: e.target.value })}
            className="bg-panel2 border border-line rounded-lg px-3 py-2 text-sm text-ice placeholder:text-fog outline-none focus:border-signal"
          />
          <input
            placeholder="Email"
            value={profile.email}
            onChange={(e) => setProfile({ email: e.target.value })}
            className="bg-panel2 border border-line rounded-lg px-3 py-2 text-sm text-ice placeholder:text-fog outline-none focus:border-signal"
          />
          <input
            placeholder="Phone (optional)"
            value={profile.phone}
            onChange={(e) => setProfile({ phone: e.target.value })}
            className="bg-panel2 border border-line rounded-lg px-3 py-2 text-sm text-ice placeholder:text-fog outline-none focus:border-signal"
          />
          <input
            placeholder="LinkedIn URL (optional)"
            value={profile.linkedin}
            onChange={(e) => setProfile({ linkedin: e.target.value })}
            className="bg-panel2 border border-line rounded-lg px-3 py-2 text-sm text-ice placeholder:text-fog outline-none focus:border-signal"
          />
          <input
            placeholder="GitHub URL (optional)"
            value={profile.github}
            onChange={(e) => setProfile({ github: e.target.value })}
            className="bg-panel2 border border-line rounded-lg px-3 py-2 text-sm text-ice placeholder:text-fog outline-none focus:border-signal"
          />
          <input
            placeholder="Target roles (e.g. AI/ML Engineer)"
            value={profile.target_roles}
            onChange={(e) => setProfile({ target_roles: e.target.value })}
            className="bg-panel2 border border-line rounded-lg px-3 py-2 text-sm text-ice placeholder:text-fog outline-none focus:border-signal"
          />
          <textarea
            placeholder="Highlight projects (optional, one per line)"
            value={profile.highlight_projects}
            onChange={(e) => setProfile({ highlight_projects: e.target.value })}
            className="col-span-2 bg-panel2 border border-line rounded-lg px-3 py-2 text-sm text-ice placeholder:text-fog outline-none focus:border-signal h-20 resize-none"
          />
        </div>
      </Panel>

      <div className="grid grid-cols-2 gap-4">
        <Panel title="Recruiter list" eyebrow="Excel (.xlsx)">
          <p className="text-xs text-fog mb-3">Needs columns: Company Name, HR / Contact Person, Email ID</p>
          <button
            onClick={() => recruitersInputRef.current?.click()}
            className="w-full border border-dashed border-line rounded-lg py-6 flex flex-col items-center gap-2 text-fog hover:border-signal hover:text-ice transition-colors text-sm"
          >
            <Upload size={18} />
            {recruiterCount !== null ? `${recruiterCount} valid emails found` : "Upload recruiter Excel"}
          </button>
          <input
            ref={recruitersInputRef}
            type="file"
            accept=".xlsx"
            className="hidden"
            onChange={(e) => e.target.files?.[0] && handleRecruitersUpload(e.target.files[0])}
          />
        </Panel>
        <Panel title="Resume attachment" eyebrow="PDF or DOCX">
          <button
            onClick={() => resumeInputRef.current?.click()}
            className="w-full border border-dashed border-line rounded-lg py-6 flex flex-col items-center gap-2 text-fog hover:border-signal hover:text-ice transition-colors text-sm"
          >
            <Upload size={18} />
            {resumeFile ? resumeFile.name : "Upload resume file"}
          </button>
          <input
            ref={resumeInputRef}
            type="file"
            accept=".pdf,.docx"
            className="hidden"
            onChange={(e) => e.target.files?.[0] && setResumeFile(e.target.files[0])}
          />
        </Panel>
      </div>

      <Panel title="Send settings">
        <div className="grid grid-cols-2 gap-3 mb-4">
          <input
            placeholder="Your Gmail address"
            value={senderEmail}
            onChange={(e) => setSenderEmail(e.target.value)}
            className="bg-panel2 border border-line rounded-lg px-3 py-2 text-sm text-ice placeholder:text-fog outline-none focus:border-signal"
          />
          <input
            placeholder="Gmail App Password"
            type="password"
            value={appPassword}
            onChange={(e) => setAppPassword(e.target.value)}
            className="bg-panel2 border border-line rounded-lg px-3 py-2 text-sm text-ice placeholder:text-fog outline-none focus:border-signal"
          />
        </div>
        <label className="text-xs text-fog block mb-2">Delay between emails: {delay}s</label>
        <input
          type="range"
          min={10}
          max={60}
          value={delay}
          onChange={(e) => setDelay(Number(e.target.value))}
          className="w-full accent-mint"
        />

        <div className="flex gap-3 mt-5">
          <button
            onClick={handlePreview}
            className="flex items-center gap-2 border border-line px-4 py-2.5 rounded-lg text-sm text-ice hover:border-signal transition"
          >
            <Eye size={16} /> Preview email
          </button>
          <button
            onClick={handleSend}
            disabled={sending}
            className="flex items-center gap-2 bg-mint text-ink font-semibold px-4 py-2.5 rounded-lg disabled:opacity-40 hover:brightness-110 transition"
          >
            {sending ? <Loader2 className="animate-spin" size={16} /> : <Send size={16} />}
            {sending ? "Sending…" : `Send to ${recruiterCount ?? 0} recruiters`}
          </button>
        </div>
      </Panel>

      {error && <p className="text-rose text-sm">{error}</p>}

      {preview && (
        <Panel title="Email preview">
          <pre className="text-sm text-fog whitespace-pre-wrap font-body">{preview}</pre>
        </Panel>
      )}

      {results.length > 0 && (
        <Panel title="Send results">
          <ul className="space-y-2 text-sm">
            {results.map((r, i) => (
              <li key={i} className={r.status === "sent" ? "text-mint" : "text-rose"}>
                {r.status === "sent" ? "✓" : "✗"} {r.hr_name} · {r.company} · {r.email} — {r.status}
              </li>
            ))}
          </ul>
        </Panel>
      )}
    </div>
  );
}
