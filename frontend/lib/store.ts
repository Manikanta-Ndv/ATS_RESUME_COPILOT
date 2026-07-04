import { create } from "zustand";
import { persist } from "zustand/middleware";
import type { ATSResult, SenderProfile } from "./api";

interface AppState {
  resumeText: string;
  jdText: string;
  atsResult: ATSResult | null;
  profile: SenderProfile;
  setResumeText: (t: string) => void;
  setJdText: (t: string) => void;
  setAtsResult: (r: ATSResult | null) => void;
  setProfile: (p: Partial<SenderProfile>) => void;
  reset: () => void;
}

const emptyProfile: SenderProfile = {
  full_name: "",
  phone: "",
  email: "",
  linkedin: "",
  github: "",
  target_roles: "relevant roles",
  highlight_projects: "",
  years_experience_summary: "",
};

export const useAppStore = create<AppState>()(
  persist(
    (set) => ({
      resumeText: "",
      jdText: "",
      atsResult: null,
      profile: emptyProfile,
      setResumeText: (t) => set({ resumeText: t }),
      setJdText: (t) => set({ jdText: t }),
      setAtsResult: (r) => set({ atsResult: r }),
      setProfile: (p) => set((s) => ({ profile: { ...s.profile, ...p } })),
      reset: () => set({ resumeText: "", jdText: "", atsResult: null }),
    }),
    { name: "recruitment-copilot-store" }
  )
);
