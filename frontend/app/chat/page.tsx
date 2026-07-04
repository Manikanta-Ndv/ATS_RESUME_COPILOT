"use client";

import { useState } from "react";
import { Loader2, Send } from "lucide-react";
import Panel from "@/components/Panel";
import MarkdownView from "@/components/MarkdownView";
import { api } from "@/lib/api";
import { useAppStore } from "@/lib/store";

interface Message {
  role: "user" | "assistant";
  content: string;
  agent?: string;
}

export default function ChatPage() {
  const { resumeText, jdText, atsResult } = useAppStore();
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);

  async function send() {
    if (!input.trim()) return;
    const query = input.trim();
    setMessages((m) => [...m, { role: "user", content: query }]);
    setInput("");
    setLoading(true);
    try {
      const { answer, agent_used } = await api.chat(query, resumeText, jdText, atsResult?.missing_skills ?? []);
      setMessages((m) => [...m, { role: "assistant", content: answer, agent: agent_used }]);
    } catch (e) {
      setMessages((m) => [...m, { role: "assistant", content: e instanceof Error ? e.message : "Something went wrong." }]);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="p-8 max-w-3xl mx-auto flex flex-col h-[calc(100vh-4rem)]">
      <header className="mb-4">
        <h1 className="font-display font-bold text-2xl text-ice">Career Chat</h1>
        <p className="text-fog text-sm mt-1">Ask anything about your resume, this job, or how to close the gap.</p>
      </header>

      <Panel className="flex-1 overflow-y-auto scrollbar-thin space-y-4 mb-4">
        {messages.length === 0 && (
          <p className="text-fog text-sm">
            Try: “What's my biggest weakness for this role?” or “How should I explain my project experience?”
          </p>
        )}
        {messages.map((m, i) => (
          <div key={i} className={m.role === "user" ? "text-right" : ""}>
            <div
              className={
                m.role === "user"
                  ? "inline-block bg-signal/15 border border-signal/30 text-ice rounded-lg px-4 py-2 text-sm max-w-[80%]"
                  : "inline-block bg-panel2 border border-line rounded-lg px-4 py-3 text-left max-w-[85%]"
              }
            >
              {m.role === "assistant" ? <MarkdownView content={m.content} /> : m.content}
              {m.agent && <div className="text-[10px] font-mono text-fog mt-2 uppercase tracking-wide">{m.agent}</div>}
            </div>
          </div>
        ))}
        {loading && <Loader2 className="animate-spin text-fog" size={18} />}
      </Panel>

      <div className="flex gap-2">
        <input
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && send()}
          placeholder="Ask a question…"
          className="flex-1 bg-panel2 border border-line rounded-lg px-4 py-3 text-sm text-ice placeholder:text-fog focus:border-signal outline-none"
        />
        <button
          onClick={send}
          disabled={loading || !input.trim()}
          className="bg-mint text-ink px-4 rounded-lg disabled:opacity-40 hover:brightness-110 transition"
        >
          <Send size={18} />
        </button>
      </div>
    </div>
  );
}
