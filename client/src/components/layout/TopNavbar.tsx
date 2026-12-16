import React, { useEffect, useRef, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import {
  Bell,
  ChevronRight,
  Menu,
  Moon,
  PanelLeftClose,
  PanelLeftOpen,
  Search,
  Stethoscope,
  Sun,
  UserCheck,
} from "lucide-react";
import { usePreferences } from "@/context/PreferencesContext";
import { useDashboardStats } from "@/hooks/usePatients";
import { StatusBadge } from "@/components/ui/StatusBadge";
import { formatDisplayDate } from "@/utils/formatters";
import { cn } from "@/utils/cn";

interface TopNavbarProps {
  onOpenMobileMenu: () => void;
  mobileMenuOpen: boolean;
}

interface RouteMeta {
  title: string;
  breadcrumb: string[];
}

function getRouteMeta(pathname: string): RouteMeta {
  if (pathname === "/") {
    return { title: "Dashboard", breadcrumb: ["Overview"] };
  }
  if (pathname === "/patients") {
    return { title: "Patient Management", breadcrumb: ["Patients", "Directory"] };
  }
  if (pathname === "/patients/new") {
    return { title: "Add Patient", breadcrumb: ["Patients", "New Admission"] };
  }
  if (pathname.endsWith("/edit")) {
    return { title: "Edit Patient", breadcrumb: ["Patients", "Update Record"] };
  }
  if (pathname.startsWith("/patients/")) {
    return { title: "Patient Details", breadcrumb: ["Patients", "Profile"] };
  }
  if (pathname === "/settings") {
    return { title: "Settings", breadcrumb: ["System", "Preferences"] };
  }
  return { title: "DScribe Care", breadcrumb: ["Portal"] };
}

export function TopNavbar({ onOpenMobileMenu, mobileMenuOpen }: TopNavbarProps) {
  const location = useLocation();
  const navigate = useNavigate();
  const meta = getRouteMeta(location.pathname);

  const {
    sidebarCollapsed,
    toggleSidebar,
    resolvedTheme,
    toggleTheme,
  } = usePreferences();

  const [quickQuery, setQuickQuery] = useState("");
  const [notifOpen, setNotifOpen] = useState(false);
  const searchRef = useRef<HTMLInputElement>(null);
  const notifContainerRef = useRef<HTMLDivElement>(null);

  const { data: stats } = useDashboardStats();
  const recentAdmissions = stats?.recent_admissions ?? [];

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        searchRef.current?.focus();
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, []);

  useEffect(() => {
    if (!notifOpen) return;
    const handleClickOutside = (e: MouseEvent) => {
      if (
        notifContainerRef.current &&
        !notifContainerRef.current.contains(e.target as Node)
      ) {
        setNotifOpen(false);
      }
    };
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === "Escape") setNotifOpen(false);
    };
    document.addEventListener("mousedown", handleClickOutside);
    document.addEventListener("keydown", handleEsc);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      document.removeEventListener("keydown", handleEsc);
    };
  }, [notifOpen]);

  const handleQuickSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = quickQuery.trim();
    if (trimmed) {
      navigate(`/patients?name=${encodeURIComponent(trimmed)}`);
    } else {
      navigate("/patients");
    }
  };

  return (
    <header className="sticky top-0 z-30 flex h-16 items-center justify-between gap-3 border-b border-line bg-surface/95 px-4 backdrop-blur sm:px-6">
      <div className="flex min-w-0 items-center gap-3">
        {/* Mobile Drawer Trigger */}
        <button
          type="button"
          onClick={onOpenMobileMenu}
          aria-label="Open navigation menu"
          aria-expanded={mobileMenuOpen}
          className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-line bg-surface text-ink hover:bg-subtle lg:hidden"
        >
          <Menu className="h-5 w-5" aria-hidden="true" />
        </button>

        {/* Desktop Left Sidebar Open / Close Icon */}
        <button
          type="button"
          onClick={toggleSidebar}
          aria-label={sidebarCollapsed ? "Open left sidebar" : "Close left sidebar"}
          aria-expanded={!sidebarCollapsed}
          title={sidebarCollapsed ? "Open left sidebar" : "Close left sidebar"}
          className="hidden h-9 w-9 items-center justify-center rounded-lg border border-line bg-canvas text-ink-secondary transition-colors hover:bg-subtle hover:text-ink lg:inline-flex"
        >
          {sidebarCollapsed ? (
            <PanelLeftOpen className="h-4 w-4" aria-hidden="true" />
          ) : (
            <PanelLeftClose className="h-4 w-4" aria-hidden="true" />
          )}
        </button>

        <div className="min-w-0">
          <div className="flex items-center gap-1.5 text-[11.5px] text-ink-muted">
            <span>DScribe</span>
            {meta.breadcrumb.map((crumb) => (
              <span key={crumb} className="inline-flex items-center gap-1.5">
                <ChevronRight className="h-3 w-3" aria-hidden="true" />
                <span className="truncate">{crumb}</span>
              </span>
            ))}
          </div>
          <p className="truncate font-display text-[16px] font-bold text-ink sm:text-[17px]">
            {meta.title}
          </p>
        </div>
      </div>

      <div className="flex items-center gap-2 sm:gap-2.5">
        <div role="search" className="hidden md:block">
          <form onSubmit={handleQuickSearchSubmit} className="relative">
            <Search
              className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-muted"
              aria-hidden="true"
            />
            <input
              ref={searchRef}
              type="search"
              value={quickQuery}
              onChange={(e) => setQuickQuery(e.target.value)}
              placeholder="Quick search patient..."
              aria-label="Quick search patient"
              className="h-9 w-[210px] rounded-pill border border-line bg-canvas pl-9 pr-12 text-[13px] text-ink placeholder:text-ink-muted transition-all focus:w-[260px] focus:border-teal focus:bg-surface focus:outline-none focus:ring-2 focus:ring-teal/20"
            />
            <kbd className="pointer-events-none absolute right-2.5 top-1/2 -translate-y-1/2 rounded border border-line bg-surface px-1.5 py-0.5 text-[10px] font-medium text-ink-muted">
              ⌘K
            </kbd>
          </form>
        </div>

        {/* Theme Toggler (Light / Dark Mode) */}
        <button
          type="button"
          onClick={toggleTheme}
          aria-label={
            resolvedTheme === "dark"
              ? "Switch to light mode"
              : "Switch to dark mode"
          }
          aria-pressed={resolvedTheme === "dark"}
          title={
            resolvedTheme === "dark"
              ? "Switch to light mode"
              : "Switch to dark mode"
          }
          className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-line bg-surface text-ink-secondary transition-colors hover:bg-subtle hover:text-ink"
        >
          {resolvedTheme === "dark" ? (
            <Sun className="h-4 w-4 text-amber-400" aria-hidden="true" />
          ) : (
            <Moon className="h-4 w-4" aria-hidden="true" />
          )}
        </button>

        {/* Notifications Popover */}
        <div ref={notifContainerRef} className="relative">
          <button
            type="button"
            onClick={() => setNotifOpen((prev) => !prev)}
            aria-label="Recent admissions notifications"
            aria-expanded={notifOpen}
            title="Recent admission activity"
            className={cn(
              "relative inline-flex h-9 w-9 items-center justify-center rounded-full border border-line bg-surface text-ink-secondary transition-colors hover:bg-subtle hover:text-ink",
              notifOpen && "border-teal bg-teal-soft text-teal"
            )}
          >
            <Bell className="h-4 w-4" aria-hidden="true" />
            {(stats?.todays_admissions ?? 0) > 0 && (
              <span
                aria-hidden="true"
                className="absolute right-1.5 top-1.5 h-2 w-2 rounded-full bg-teal ring-2 ring-surface"
              />
            )}
          </button>

          {notifOpen && (
            <div
              role="region"
              aria-label="Recent admissions feed"
              className="absolute right-0 z-40 mt-2 w-[310px] rounded-card border border-line bg-surface p-3 shadow-elevated sm:w-[340px]"
            >
              <div className="flex items-center justify-between border-b border-line px-1 pb-2.5">
                <div>
                  <p className="font-display text-[13.5px] font-semibold text-ink">
                    Admission Activity
                  </p>
                  <p className="text-[11.5px] text-ink-muted">
                    {stats?.todays_admissions ?? 0} admission(s) recorded today
                  </p>
                </div>
                <Link
                  to="/patients"
                  onClick={() => setNotifOpen(false)}
                  className="text-[12px] font-medium text-teal hover:underline"
                >
                  View all
                </Link>
              </div>

              <div className="mt-2 max-h-[280px] divide-y divide-line overflow-y-auto">
                {recentAdmissions.length === 0 ? (
                  <p className="py-6 text-center text-[12.5px] text-ink-muted">
                    No active admitted patients right now.
                  </p>
                ) : (
                  recentAdmissions.map((patient) => (
                    <Link
                      key={patient.id}
                      to={`/patients/${patient.id}`}
                      onClick={() => setNotifOpen(false)}
                      className="flex items-start justify-between gap-2 rounded-lg px-2 py-2.5 transition-colors hover:bg-subtle"
                    >
                      <div className="min-w-0">
                        <p className="truncate text-[13px] font-medium text-ink">
                          {patient.name}
                        </p>
                        <p className="truncate text-[11.5px] text-ink-muted">
                          {patient.ward} · {patient.doctor}
                        </p>
                        <p className="mt-0.5 text-[11px] text-ink-muted">
                          Admitted {formatDisplayDate(patient.admission_date)}
                        </p>
                      </div>
                      <StatusBadge status={patient.status} className="shrink-0" />
                    </Link>
                  ))
                )}
              </div>
            </div>
          )}
        </div>

        {/* Hospital Staff Profile */}
        <div className="flex items-center gap-2.5 rounded-pill border border-line bg-canvas py-1 pl-1.5 pr-3">
          <div className="flex h-7 w-7 items-center justify-center rounded-full border border-teal-border bg-teal-soft text-teal">
            <Stethoscope className="h-3.5 w-3.5" aria-hidden="true" />
          </div>
          <div className="hidden leading-tight sm:block">
            <p className="flex items-center gap-1 text-[12.5px] font-semibold text-ink">
              <span>Admissions Desk</span>
              <UserCheck className="h-3 w-3 text-teal" aria-hidden="true" />
            </p>
            <p className="text-[11px] text-ink-muted">Hospital Staff</p>
          </div>
        </div>
      </div>
    </header>
  );
}
