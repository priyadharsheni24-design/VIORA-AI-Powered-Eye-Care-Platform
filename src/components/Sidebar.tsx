import React from "react";
import {
  Activity,
  ArrowRight,
  Calendar,
  Eye,
  FileText,
  HelpCircle,
  LayoutGrid,
  LogOut,
  ScanEye,
  Settings,
  Sparkles,
  Sun,
  Timer,
  User,
  Users,
  X,
} from "lucide-react";
import type { NavPageId, PatientProfile } from "../types/viora";

interface SidebarProps {
  activePage: NavPageId;
  onNavigate: (page: NavPageId) => void;
  onLogout: () => void;
  profile: PatientProfile;
  mobileOpen: boolean;
  onCloseMobile: () => void;
}

const WORKSPACE_ITEMS: Array<{
  id: NavPageId;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
  badge?: string;
}> = [
  { id: "overview", label: "Overview", icon: LayoutGrid },
  { id: "profile", label: "My profile", icon: User },
  { id: "appointments", label: "Appointments", icon: Calendar },
  { id: "records", label: "Eye records", icon: FileText },
  { id: "progress", label: "My progress", icon: Activity },
  { id: "ai-assistant", label: "AI eye assistant", icon: Sparkles, badge: "AI" },
  { id: "vision-screening", label: "Vision screening", icon: ScanEye },
  { id: "personal-care-plan", label: "Personal care plan", icon: Eye },
  { id: "community", label: "Eye-care community", icon: Users },
  { id: "screen-break", label: "Screen break coach", icon: Timer },
  { id: "daily-wellness", label: "Daily wellness", icon: Sun },
];

const SUPPORT_ITEMS: Array<{
  id: NavPageId;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
}> = [
  { id: "help", label: "Help centre", icon: HelpCircle },
  { id: "settings", label: "Settings", icon: Settings },
];

export const Sidebar: React.FC<SidebarProps> = ({
  activePage,
  onNavigate,
  onLogout,
  profile,
  mobileOpen,
  onCloseMobile,
}) => {
  const initialLetter = (profile.fullName.trim()[0] || "P").toUpperCase();

  const renderContent = () => (
    <div className="flex h-full flex-col bg-white/95 backdrop-blur-md border-r border-slate-200/80">
      <div className="flex items-center justify-between px-5 pt-5 pb-4">
        <button
          type="button"
          onClick={() => onNavigate("overview")}
          className="flex items-center gap-3 text-left focus:outline-none"
        >
          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#5B35D5] text-white shadow-sm">
            <Eye className="h-5 w-5" />
          </span>
          <span>
            <span className="block text-[20px] font-bold leading-none tracking-tight text-slate-900">
              viora.
            </span>
            <span className="mt-1 block text-[10px] font-semibold tracking-[0.14em] text-slate-400">
              EYE CARE, MADE PERSONAL
            </span>
          </span>
        </button>
        <button
          type="button"
          onClick={onCloseMobile}
          className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100 lg:hidden"
          aria-label="Close navigation menu"
        >
          <X className="h-5 w-5" />
        </button>
      </div>

      <div className="flex-1 overflow-y-auto px-3 pb-4">
        <p className="px-3 pt-2 pb-2 text-[11px] font-semibold tracking-[0.1em] text-slate-400">
          PATIENT WORKSPACE
        </p>
        <nav className="space-y-0.5" aria-label="Patient workspace">
          {WORKSPACE_ITEMS.map((item) => {
            const Icon = item.icon;
            const isActive = activePage === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  onNavigate(item.id);
                  onCloseMobile();
                }}
                className={`flex w-full items-center justify-between rounded-xl px-3 py-2.5 text-sm transition-colors ${
                  isActive
                    ? "bg-[#F2ECFE] font-semibold text-[#4C28B8]"
                    : "font-medium text-slate-600 hover:bg-slate-100/80 hover:text-slate-900"
                }`}
              >
                <span className="flex items-center gap-3 truncate">
                  <Icon
                    className={`h-[18px] w-[18px] shrink-0 ${
                      isActive ? "text-[#5B35D5]" : "text-slate-400"
                    }`}
                  />
                  <span className="truncate">{item.label}</span>
                </span>
                {item.badge && (
                  <span className="ml-2 shrink-0 rounded-md bg-[#EAE2FD] px-1.5 py-0.5 text-[10px] font-bold text-[#5B35D5]">
                    {item.badge}
                  </span>
                )}
              </button>
            );
          })}
        </nav>

        <p className="px-3 pt-5 pb-2 text-[11px] font-semibold tracking-[0.1em] text-slate-400">
          SUPPORT
        </p>
        <nav className="space-y-0.5" aria-label="Support">
          {SUPPORT_ITEMS.map((item) => {
            const Icon = item.icon;
            const isActive = activePage === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  onNavigate(item.id);
                  onCloseMobile();
                }}
                className={`flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm transition-colors ${
                  isActive
                    ? "bg-[#F2ECFE] font-semibold text-[#4C28B8]"
                    : "font-medium text-slate-600 hover:bg-slate-100/80 hover:text-slate-900"
                }`}
              >
                <Icon
                  className={`h-[18px] w-[18px] shrink-0 ${
                    isActive ? "text-[#5B35D5]" : "text-slate-400"
                  }`}
                />
                <span>{item.label}</span>
              </button>
            );
          })}
        </nav>
      </div>

      <div className="p-3 pt-2 space-y-3 border-t border-slate-100">
        <div className="rounded-2xl bg-gradient-to-br from-[#341677] via-[#4A22A4] to-[#6338CE] p-4 text-white">
          <p className="text-sm font-semibold">Your eye health matters</p>
          <p className="mt-1 text-xs leading-relaxed text-violet-100/90">
            Keep your records together and stay connected with your eye-care team.
          </p>
          <button
            type="button"
            onClick={() => {
              onNavigate("records");
              onCloseMobile();
            }}
            className="mt-3 inline-flex items-center gap-1.5 text-xs font-semibold text-white hover:underline"
          >
            View records <ArrowRight className="h-3.5 w-3.5" />
          </button>
        </div>

        <div className="flex items-center justify-between gap-2 rounded-xl px-1.5 py-1">
          <button
            type="button"
            onClick={() => {
              onNavigate("profile");
              onCloseMobile();
            }}
            className="flex min-w-0 flex-1 items-center gap-2.5 rounded-xl px-1.5 py-1 text-left hover:bg-slate-50 transition-colors"
          >
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#EDE7FE] text-sm font-bold text-[#4C28B8]">
              {initialLetter}
            </span>
            <span className="min-w-0 flex-1">
              <span className="block truncate text-sm font-semibold text-slate-900">
                {profile.fullName || "Patient"}
              </span>
              <span className="block truncate text-xs text-slate-500">
                Patient account
              </span>
            </span>
          </button>

          <button
            type="button"
            onClick={() => {
              onCloseMobile();
              onLogout();
            }}
            title="Log out"
            aria-label="Log out"
            className="inline-flex shrink-0 items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-600 hover:border-rose-200 hover:bg-rose-50 hover:text-rose-700 transition-colors"
          >
            <LogOut className="h-3.5 w-3.5" />
            <span>Log out</span>
          </button>
        </div>
      </div>
    </div>
  );

  return (
    <>
      <aside className="hidden lg:block lg:w-[260px] lg:shrink-0 lg:sticky lg:top-0 lg:h-screen">
        {renderContent()}
      </aside>

      {mobileOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div
            className="fixed inset-0 bg-slate-900/40 backdrop-blur-xs"
            onClick={onCloseMobile}
          />
          <div className="relative z-10 h-full w-[270px] max-w-[85vw]">
            {renderContent()}
          </div>
        </div>
      )}
    </>
  );
};
