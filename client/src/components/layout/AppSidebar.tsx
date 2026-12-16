import { useEffect, useRef } from "react";
import { NavLink, useLocation } from "react-router-dom";
import {
  Building2,
  LayoutDashboard,
  PanelLeftClose,
  PanelLeftOpen,
  Settings,
  UserPlus,
  Users,
  X,
} from "lucide-react";
import { usePreferences } from "@/context/PreferencesContext";
import { cn } from "@/utils/cn";

interface AppSidebarProps {
  mobileOpen: boolean;
  onCloseMobile: () => void;
}

const NAV_ITEMS = [
  { to: "/", label: "Dashboard", icon: LayoutDashboard, end: true },
  { to: "/patients", label: "Patients", icon: Users, end: true },
  { to: "/patients/new", label: "Add Patient", icon: UserPlus, end: true },
  { to: "/settings", label: "Settings", icon: Settings, end: true },
];

function BrandMark({ collapsed = false }: { collapsed?: boolean }) {
  return (
    <div className={cn("flex items-center gap-2.5", collapsed && "justify-center")}>
      <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-[10px] bg-teal text-white shadow-sm">
        <svg
          width="18"
          height="18"
          viewBox="0 0 24 24"
          fill="none"
          aria-hidden="true"
          className="shrink-0"
        >
          <path
            d="M12 4v16M4 12h16"
            stroke="currentColor"
            strokeWidth="2.4"
            strokeLinecap="round"
          />
          <rect
            x="3"
            y="3"
            width="18"
            height="18"
            rx="5"
            stroke="currentColor"
            strokeWidth="1.6"
            opacity="0.35"
          />
        </svg>
      </div>
      {!collapsed && (
        <div className="min-w-0">
          <div className="flex items-baseline gap-1">
            <span className="font-display text-[17px] font-bold tracking-tight text-ink">
              DScribe
            </span>
            <span className="text-[12px] font-semibold text-teal">Care</span>
          </div>
          <p className="truncate text-[11px] font-medium text-ink-muted">
            Admission Portal
          </p>
        </div>
      )}
    </div>
  );
}

function SidebarContent({
  collapsed,
  onNavigate,
}: {
  collapsed: boolean;
  onNavigate?: () => void;
}) {
  const location = useLocation();

  return (
    <div className="flex flex-1 flex-col justify-between overflow-y-auto px-3 py-4">
      <div>
        {!collapsed && (
          <div className="mb-5 rounded-[12px] border border-line bg-canvas px-3 py-2.5">
            <div className="flex items-center gap-2.5">
              <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-line bg-surface text-teal">
                <Building2 className="h-4 w-4" aria-hidden="true" />
              </div>
              <div className="min-w-0">
                <p className="truncate text-[12.5px] font-semibold text-ink">
                  Central Medical Wing
                </p>
                <p className="truncate text-[11px] text-ink-muted">
                  Inpatient Admissions
                </p>
              </div>
            </div>
          </div>
        )}

        {!collapsed && (
          <p className="mb-2 px-2.5 text-[11px] font-semibold uppercase tracking-wider text-ink-muted">
            Hospital Desk
          </p>
        )}

        <nav aria-label="Main navigation" className="space-y-1">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const isPatientsSubroute =
              item.to === "/patients" &&
              location.pathname.startsWith("/patients/") &&
              location.pathname !== "/patients/new";

            return (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.end}
                onClick={onNavigate}
                title={collapsed ? item.label : undefined}
                aria-label={collapsed ? item.label : undefined}
                className={({ isActive }) => {
                  const active = isActive || isPatientsSubroute;
                  return cn(
                    "group flex items-center gap-3 rounded-[10px] px-3 py-2.5 text-[14px] font-medium transition-colors",
                    collapsed && "justify-center px-2",
                    active
                      ? "border border-teal-border/80 bg-teal-soft text-teal-hover dark:text-teal"
                      : "border border-transparent text-ink-secondary hover:bg-subtle hover:text-ink"
                  );
                }}
              >
                {({ isActive }) => {
                  const active = isActive || isPatientsSubroute;
                  return (
                    <>
                      <Icon
                        className={cn(
                          "h-[18px] w-[18px] shrink-0 transition-colors",
                          active
                            ? "text-teal"
                            : "text-ink-muted group-hover:text-ink"
                        )}
                        aria-hidden="true"
                      />
                      {!collapsed && <span className="truncate">{item.label}</span>}
                    </>
                  );
                }}
              </NavLink>
            );
          })}
        </nav>
      </div>

      {!collapsed && (
        <div className="mt-6 rounded-[12px] border border-line bg-canvas p-3">
          <div className="flex items-center gap-1.5">
            <span className="h-2 w-2 rounded-full bg-teal animate-pulse" aria-hidden="true" />
            <p className="text-[11.5px] font-semibold text-ink">
              Real-Time Bed Registry
            </p>
          </div>
          <p className="mt-0.5 text-[11.5px] leading-relaxed text-ink-muted">
            Admissions, edits &amp; discharges sync live with MongoDB.
          </p>
        </div>
      )}
    </div>
  );
}

export function AppSidebar({ mobileOpen, onCloseMobile }: AppSidebarProps) {
  const { sidebarCollapsed, toggleSidebar } = usePreferences();
  const dialogRef = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (mobileOpen && !dialog.open) {
      dialog.showModal();
    } else if (!mobileOpen && dialog.open) {
      dialog.close();
    }
  }, [mobileOpen]);

  return (
    <>
      {/* Desktop / Tablet Persistent Collapsible Sidebar */}
      <aside
        aria-label="Primary sidebar"
        className={cn(
          "hidden lg:flex lg:flex-col lg:shrink-0 border-r border-line bg-surface transition-[width] duration-200",
          sidebarCollapsed ? "lg:w-[76px]" : "lg:w-[252px]"
        )}
      >
        <div
          className={cn(
            "flex h-16 items-center border-b border-line px-4",
            sidebarCollapsed ? "justify-center px-2" : "justify-between"
          )}
        >
          <BrandMark collapsed={sidebarCollapsed} />
          {!sidebarCollapsed && (
            <button
              type="button"
              onClick={toggleSidebar}
              aria-label="Close left sidebar"
              title="Close sidebar"
              aria-expanded={!sidebarCollapsed}
              className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-line bg-canvas text-ink-secondary transition-colors hover:bg-subtle hover:text-ink"
            >
              <PanelLeftClose className="h-4 w-4" aria-hidden="true" />
            </button>
          )}
        </div>

        {sidebarCollapsed && (
          <div className="flex justify-center border-b border-line py-2.5">
            <button
              type="button"
              onClick={toggleSidebar}
              aria-label="Open left sidebar"
              title="Open sidebar"
              aria-expanded={!sidebarCollapsed}
              className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-line bg-canvas text-ink-secondary transition-colors hover:border-teal-border hover:bg-teal-soft hover:text-teal"
            >
              <PanelLeftOpen className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
        )}

        <SidebarContent collapsed={sidebarCollapsed} />

        <div className="border-t border-line p-2.5">
          <button
            type="button"
            onClick={toggleSidebar}
            aria-label={sidebarCollapsed ? "Expand left sidebar" : "Collapse left sidebar"}
            title={sidebarCollapsed ? "Open sidebar" : "Close sidebar"}
            className={cn(
              "flex w-full items-center gap-2.5 rounded-[10px] px-3 py-2 text-[13px] font-medium text-ink-secondary transition-colors hover:bg-subtle hover:text-ink",
              sidebarCollapsed && "justify-center px-0"
            )}
          >
            {sidebarCollapsed ? (
              <PanelLeftOpen className="h-4 w-4 shrink-0" aria-hidden="true" />
            ) : (
              <>
                <PanelLeftClose className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span>Collapse Sidebar</span>
              </>
            )}
          </button>
        </div>
      </aside>

      {/* Mobile Native Modal Navigation Drawer */}
      <dialog
        ref={dialogRef}
        aria-label="Mobile navigation menu"
        onClose={() => onCloseMobile()}
        onClick={(e) => {
          if (e.target === dialogRef.current) {
            onCloseMobile();
          }
        }}
        className="m-0 h-dvh max-h-none w-[280px] max-w-[85vw] border-r border-line bg-surface p-0 shadow-elevated lg:hidden"
      >
        <div className="flex h-full flex-col">
          <div className="flex h-16 items-center justify-between border-b border-line px-4">
            <BrandMark />
            <button
              type="button"
              autoFocus
              onClick={onCloseMobile}
              aria-label="Close navigation menu"
              className="rounded-lg p-2 text-ink-muted hover:bg-subtle hover:text-ink"
            >
              <X className="h-5 w-5" aria-hidden="true" />
            </button>
          </div>
          <SidebarContent collapsed={false} onNavigate={onCloseMobile} />
        </div>
      </dialog>
    </>
  );
}
