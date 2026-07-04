const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000";

async function request<T>(path: string, options?: RequestInit): Promise<T> {
  const res = await fetch(`${API_URL}${path}`, {
    ...options,
    headers: {
      ...(options?.body instanceof FormData ? {} : { "Content-Type": "application/json" }),
      ...options?.headers,
    },
  });

  if (!res.ok) {
    let detail = res.statusText;
    try {
      const data = await res.json();
      detail = data.detail || detail;
    } catch {
      // ignore parse errors, fall back to statusText
    }
    throw new Error(detail);
  }

  return res.json() as Promise<T>;
}

export interface ATSResult {
  ats_score: number;
  keyword_score: number;
  semantic_score: number;
  experience_score: number;
  experience_msg: string;
  education_score: number;
  education_msg: string;
  format_score: number;
  format_issues: string[];
  format_suggestions: string[];
  matched_skills: string[];
  missing_skills: string[];
  total_jd_skills: number;
  total_matched: number;
}

export interface SenderProfile {
  full_name: string;
  phone?: string;
  email: string;
  linkedin?: string;
  github?: string;
  target_roles: string;
  highlight_projects?: string;
  years_experience_summary?: string;
}

export const api = {
  parseResume: async (file: File): Promise<{ resume_text: string }> => {
    const form = new FormData();
    form.append("file", file);
    return request("/api/resume/parse", { method: "POST", body: form });
  },

  analyzeATS: (resume_text: string, jd_text: string): Promise<ATSResult> =>
    request("/api/ats/analyze", {
      method: "POST",
      body: JSON.stringify({ resume_text, jd_text }),
    }),

  coverLetter: (resume_text: string, jd_text: string): Promise<{ result: string }> =>
    request("/api/generate/cover-letter", {
      method: "POST",
      body: JSON.stringify({ resume_text, jd_text }),
    }),

  interviewQuestions: (resume_text: string, jd_text: string): Promise<{ result: string }> =>
    request("/api/generate/interview-questions", {
      method: "POST",
      body: JSON.stringify({ resume_text, jd_text }),
    }),

  roadmap: (missing_skills: string[]): Promise<{ result: string }> =>
    request("/api/generate/roadmap", {
      method: "POST",
      body: JSON.stringify({ missing_skills }),
    }),

  resumeReview: (resume_text: string): Promise<{ result: string }> =>
    request("/api/generate/resume-review", {
      method: "POST",
      body: JSON.stringify({ resume_text }),
    }),

  chat: (
    query: string,
    resume_text: string,
    jd_text: string,
    missing_skills: string[]
  ): Promise<{ answer: string; agent_used: string }> =>
    request("/api/chat", {
      method: "POST",
      body: JSON.stringify({ query, resume_text, jd_text, missing_skills }),
    }),

  uploadRecruiters: async (
    file: File
  ): Promise<{ count: number; recruiters: Record<string, string>[] }> => {
    const form = new FormData();
    form.append("file", file);
    return request("/api/cold-email/upload-recruiters", { method: "POST", body: form });
  },

  previewColdEmail: (
    hr_name: string,
    company_name: string,
    resume_skills: string[],
    profile: SenderProfile
  ): Promise<{ preview: string }> =>
    request("/api/cold-email/preview", {
      method: "POST",
      body: JSON.stringify({ hr_name, company_name, resume_skills, profile }),
    }),

  sendColdEmails: async (params: {
    sender_email: string;
    app_password: string;
    delay_seconds: number;
    resume_skills: string[];
    profile: SenderProfile;
    recruitersFile: File;
    resumeFile: File;
  }): Promise<{ results: { hr_name: string; company: string; email: string; status: string }[]; total: number }> => {
    const form = new FormData();
    form.append("sender_email", params.sender_email);
    form.append("app_password", params.app_password);
    form.append("delay_seconds", String(params.delay_seconds));
    form.append("resume_skills", JSON.stringify(params.resume_skills));
    form.append("profile", JSON.stringify(params.profile));
    form.append("recruiters_file", params.recruitersFile);
    form.append("resume_file", params.resumeFile);
    return request("/api/cold-email/send", { method: "POST", body: form });
  },
};
