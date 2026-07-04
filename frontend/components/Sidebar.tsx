"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  ScanLine,
  FileText,
  MessagesSquare,
  Map,
  Mail,
  LayoutDashboard,
} from "lucide-react";
import clsx from "clsx";

const NAV = [
  { href: "/", label: "Scan", icon: LayoutDashboard },
  { href: "/interview", label: "Interview Prep", icon: MessagesSquare },
  { href: "/cover-letter", label: "Cover Letter", icon: FileText },
  { href: "/roadmap", label: "Roadmap", icon: Map },
  { href: "/chat", label: "Career Chat", icon: MessagesSquare },
  { href: "/cold-email", label: "Outreach", icon: Mail },
];

export default function Sidebar() {
  const pathname = usePathname();

  return (
    <aside className="w-64 shrink-0 border-r border-line bg-panel/60 backdrop-blur-sm flex flex-col">
      <div className="flex items-center gap-2 px-6 py-6 border-b border-line">
        <ScanLine className="text-mint" size={22} />
        <div>
          <div className="font-display font-bold text-ice tracking-tight leading-none">Copilot</div>
          <div className="text-[11px] text-fog font-mono tracking-wide">ATS SCANNER v2</div>
        </div>
      </div>

      <nav className="flex-1 px-3 py-4 space-y-1">
        {NAV.map(({ href, label, icon: Icon }) => {
          const active = pathname === href;
          return (
            <Link
              key={href}
              href={href}
              className={clsx(
                "flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm transition-colors",
                active
                  ? "bg-panel2 text-ice border border-line"
                  : "text-fog hover:text-ice hover:bg-panel2/60 border border-transparent"
              )}
            >
              <Icon size={16} className={active ? "text-mint" : ""} />
              {label}
            </Link>
          );
        })}
      </nav>

      <div className="px-6 py-4 border-t border-line text-[11px] text-fog font-mono">
        local-first · your data stays in this browser
      </div>
    </aside>
  );
}
