import React, { useEffect, useRef, useState } from 'react';
import { NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom';
import {
  AlertTriangle,
  Bell,
  BookOpen,
  CheckCircle2,
  ClipboardList,
  FileSpreadsheet,
  HelpCircle,
  LayoutDashboard,
  Menu,
  RotateCcw,
  SearchCheck,
  ShieldCheck,
  X,
} from 'lucide-react';
import { ORGANISATION_PROFILE } from '../data/initialData';
import { useUnheard } from '../context/UnheardContext';

const PAGE_TITLES: Record<string, string> = {
  '/': 'Overview',
  '/programmes': 'Programmes',
  '/evidence': 'Evidence Explorer',
  '/questions': 'Hidden Questions',
  '/actions': 'Field Action Plan',
  '/reports': 'Reports',
  '/methodology': 'Settings & Methodology',
};

export function Layout() {
  const location = useLocation();
  const navigate = useNavigate();
  const {
    evidenceGaps,
    fieldTasks,
    notifications,
    unreadNotificationCount,
    markNotificationRead,
    markAllNotificationsRead,
    resetDemoData,
    toastMessage,
    clearToast,
  } = useUnheard();

  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);

  const notifRef = useRef<HTMLDivElement>(null);
  const profileRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setMobileMenuOpen(false);
    setNotifOpen(false);
    setProfileOpen(false);
  }, [location.pathname]);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (notifRef.current && !notifRef.current.contains(e.target as Node)) {
        setNotifOpen(false);
      }
      if (profileRef.current && !profileRef.current.contains(e.target as Node)) {
        setProfileOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const uninvestigatedCount = evidenceGaps.filter((g) => g.status !== 'Investigated').length;
  const openTaskCount = fieldTasks.filter((t) => t.status !== 'Completed').length;
  const pageTitle = PAGE_TITLES[location.pathname] ?? 'Overview';

  const navItems = [
    { to: '/', label: 'Overview', icon: LayoutDashboard },
    { to: '/programmes', label: 'Programmes', icon: BookOpen },
    {
      to: '/evidence',
      label: 'Evidence Explorer',
      icon: SearchCheck,
      count: uninvestigatedCount,
    },
    { to: '/questions', label: 'Hidden Questions', icon: HelpCircle },
    {
      to: '/actions',
      label: 'Field Action Plan',
      icon: ClipboardList,
      count: openTaskCount,
    },
    { to: '/reports', label: 'Reports', icon: FileSpreadsheet },
    { to: '/methodology', label: 'Settings / Methodology', icon: ShieldCheck },
  ];

  const renderNavLinks = () => (
    <nav className="space-y-1 px-3 py-4" aria-label="Primary navigation">
      {navItems.map((item) => {
        const Icon = item.icon;
        return (
          <NavLink
            key={item.to}
            to={item.to}
            end={item.to === '/'}
            className={({ isActive }) =>
              `group flex items-center justify-between rounded-lg px-3 py-2.5 text-sm font-medium transition-colors whitespace-nowrap ${
                isActive
                  ? 'bg-[#244B3C] text-white'
                  : 'text-[#292D29] hover:bg-[#DCE6DA]/55 hover:text-[#18372C]'
              }`
            }
          >
            {({ isActive }) => (
              <>
                <span className="flex items-center gap-3 min-w-0">
                  <Icon
                    className={`h-4 w-4 shrink-0 ${
                      isActive ? 'text-[#DCE6DA]' : 'text-[#777D75] group-hover:text-[#244B3C]'
                    }`}
                  />
                  <span className="truncate">{item.label}</span>
                </span>
                {typeof item.count === 'number' && item.count > 0 && (
                  <span
                    className={`ml-2 font-mono text-xs tabular-nums ${
                      isActive ? 'text-[#DCE6DA]' : 'text-[#777D75]'
                    }`}
                  >
                    {item.count}
                  </span>
                )}
              </>
            )}
          </NavLink>
        );
      })}
    </nav>
  );

  return (
    <div className="min-h-screen bg-[#F7F6F0] text-[#292D29] flex">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:flex lg:w-[272px] lg:flex-col lg:fixed lg:inset-y-0 bg-white border-r border-[#E7E8DF] no-print z-20">
        <div className="px-6 pt-6 pb-5 border-b border-[#E7E8DF]">
          <NavLink to="/" className="block focus:outline-none">
            <span className="font-serif text-2xl font-semibold tracking-tight text-[#18372C]">
              UNHEARD.
            </span>
          </NavLink>
          <p className="mt-2 text-xs leading-relaxed text-[#777D75]">
            Don&apos;t just measure who you reach. Understand who you might be missing.
          </p>
        </div>

        <div className="flex-1 overflow-y-auto">{renderNavLinks()}</div>

        <div className="px-6 py-4 border-t border-[#E7E8DF] bg-[#F7F6F0]/60">
          <p className="text-xs font-medium text-[#292D29]">Illustrative Sample Data</p>
          <p className="mt-1 text-xs leading-relaxed text-[#777D75]">
            {ORGANISATION_PROFILE.name} · {ORGANISATION_PROFILE.cohortTag}
          </p>
        </div>
      </aside>

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-40 lg:hidden no-print">
          <div
            className="fixed inset-0 bg-[#18372C]/35"
            onClick={() => setMobileMenuOpen(false)}
            aria-hidden="true"
          />
          <aside className="relative flex w-72 max-w-[85vw] flex-col h-full bg-white border-r border-[#E7E8DF] z-50">
            <div className="flex items-start justify-between px-6 pt-5 pb-4 border-b border-[#E7E8DF]">
              <div>
                <span className="font-serif text-2xl font-semibold tracking-tight text-[#18372C]">
                  UNHEARD.
                </span>
                <p className="mt-1.5 text-xs leading-relaxed text-[#777D75]">
                  The Missing Voices &amp; Evidence Explorer
                </p>
              </div>
              <button
                type="button"
                onClick={() => setMobileMenuOpen(false)}
                className="p-2 -mr-2 rounded-lg text-[#777D75] hover:text-[#292D29] hover:bg-[#F7F6F0]"
                aria-label="Close navigation menu"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <div className="flex-1 overflow-y-auto">{renderNavLinks()}</div>
            <div className="px-6 py-4 border-t border-[#E7E8DF] bg-[#F7F6F0]/60">
              <p className="text-xs font-medium text-[#292D29]">Illustrative Sample Data</p>
              <p className="mt-1 text-xs text-[#777D75]">{ORGANISATION_PROFILE.name}</p>
            </div>
          </aside>
        </div>
      )}

      {/* Main Content Shell */}
      <div className="flex-1 flex flex-col min-w-0 lg:pl-[272px]">
        {/* Top Bar */}
        <header className="sticky top-0 z-10 bg-[#F7F6F0]/95 backdrop-blur-sm border-b border-[#E7E8DF] no-print">
          <div className="max-w-7xl mx-auto px-4 sm:px-8 h-16 flex items-center justify-between gap-4">
            <div className="flex items-center gap-3 min-w-0">
              <button
                type="button"
                onClick={() => setMobileMenuOpen(true)}
                className="lg:hidden p-2 -ml-2 rounded-lg text-[#292D29] hover:bg-[#DCE6DA]/50"
                aria-label="Open navigation menu"
              >
                <Menu className="h-5 w-5" />
              </button>
              <div className="min-w-0 flex items-baseline gap-3">
                <h1 className="font-serif text-lg sm:text-xl font-semibold text-[#18372C] truncate">
                  {pageTitle}
                </h1>
                <span className="hidden sm:inline text-xs text-[#777D75] whitespace-nowrap">
                  · {ORGANISATION_PROFILE.name}
                </span>
              </div>
            </div>

            <div className="flex items-center gap-2 sm:gap-3 shrink-0">
              {/* Notifications */}
              <div className="relative" ref={notifRef}>
                <button
                  type="button"
                  onClick={() => {
                    setNotifOpen((prev) => !prev);
                    setProfileOpen(false);
                  }}
                  className="relative flex items-center gap-1.5 rounded-lg border border-[#E7E8DF] bg-white px-3 py-2 text-xs font-medium text-[#292D29] hover:border-[#244B3C]/40 transition-colors"
                  aria-label="Open evidence notifications"
                >
                  <Bell className="h-4 w-4 text-[#244B3C]" />
                  <span className="hidden sm:inline">Alerts</span>
                  {unreadNotificationCount > 0 && (
                    <span className="font-mono text-xs font-semibold text-[#9E3B2B] tabular-nums">
                      ({unreadNotificationCount})
                    </span>
                  )}
                </button>

                {notifOpen && (
                  <div className="absolute right-0 mt-2 w-80 sm:w-96 rounded-xl border border-[#E7E8DF] bg-white shadow-lg z-30 overflow-hidden">
                    <div className="flex items-center justify-between px-4 py-3 border-b border-[#E7E8DF]">
                      <span className="text-sm font-semibold text-[#18372C]">
                        Evidence Alerts
                      </span>
                      {unreadNotificationCount > 0 && (
                        <button
                          type="button"
                          onClick={markAllNotificationsRead}
                          className="text-xs font-medium text-[#244B3C] hover:underline"
                        >
                          Mark all read
                        </button>
                      )}
                    </div>
                    <div className="divide-y divide-[#E7E8DF] max-h-80 overflow-y-auto">
                      {notifications.map((item) => (
                        <button
                          key={item.id}
                          type="button"
                          onClick={() => {
                            markNotificationRead(item.id);
                            setNotifOpen(false);
                            navigate(item.route);
                          }}
                          className={`w-full text-left px-4 py-3 hover:bg-[#F7F6F0] transition-colors ${
                            item.read ? 'opacity-75' : 'bg-[#DCE6DA]/20'
                          }`}
                        >
                          <div className="flex items-start gap-2.5">
                            <AlertTriangle
                              className={`h-4 w-4 mt-0.5 shrink-0 ${
                                item.severity === 'High' ? 'text-[#9E3B2B]' : 'text-[#9A6312]'
                              }`}
                            />
                            <div className="min-w-0 flex-1">
                              <p className="text-xs font-semibold text-[#292D29]">
                                {item.title}
                              </p>
                              <p className="mt-0.5 text-xs text-[#777D75] leading-relaxed">
                                {item.detail}
                              </p>
                              <p className="mt-1 text-[11px] font-mono text-[#777D75]">
                                {item.createdAt} {item.read ? '· Read' : '· Unread'}
                              </p>
                            </div>
                          </div>
                        </button>
                      ))}
                    </div>
                  </div>
                )}
              </div>

              {/* Profile Menu */}
              <div className="relative" ref={profileRef}>
                <button
                  type="button"
                  onClick={() => {
                    setProfileOpen((prev) => !prev);
                    setNotifOpen(false);
                  }}
                  className="flex items-center gap-2.5 rounded-lg border border-[#E7E8DF] bg-white px-2.5 py-1.5 text-left hover:border-[#244B3C]/40 transition-colors"
                  aria-label="Open programme manager profile"
                >
                  <span className="h-7 w-7 rounded-md bg-[#244B3C] text-white text-xs font-semibold flex items-center justify-center shrink-0">
                    MD
                  </span>
                  <span className="hidden md:block min-w-0">
                    <span className="block text-xs font-semibold text-[#292D29] leading-tight whitespace-nowrap">
                      {ORGANISATION_PROFILE.managerName}
                    </span>
                    <span className="block text-[11px] text-[#777D75] leading-tight whitespace-nowrap">
                      Programme Manager
                    </span>
                  </span>
                </button>

                {profileOpen && (
                  <div className="absolute right-0 mt-2 w-72 rounded-xl border border-[#E7E8DF] bg-white shadow-lg z-30 p-4 space-y-3">
                    <div>
                      <p className="text-sm font-semibold text-[#18372C]">
                        {ORGANISATION_PROFILE.managerName}
                      </p>
                      <p className="text-xs text-[#777D75]">{ORGANISATION_PROFILE.managerRole}</p>
                      <p className="mt-1 text-xs font-medium text-[#244B3C]">
                        {ORGANISATION_PROFILE.name}
                      </p>
                    </div>
                    <div className="pt-3 border-t border-[#E7E8DF] space-y-2">
                      <button
                        type="button"
                        onClick={() => {
                          setProfileOpen(false);
                          navigate('/methodology');
                        }}
                        className="w-full text-left text-xs font-medium text-[#292D29] hover:text-[#244B3C] py-1"
                      >
                        Methodology &amp; Responsible AI Principles
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          resetDemoData();
                          setProfileOpen(false);
                        }}
                        className="w-full flex items-center gap-2 text-left text-xs font-medium text-[#9E3B2B] hover:underline py-1"
                      >
                        <RotateCcw className="h-3.5 w-3.5" />
                        Reset sample data to defaults
                      </button>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        </header>

        {/* Page Viewport */}
        <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-8 py-6 sm:py-8">
          <Outlet />
        </main>
      </div>

      {/* Toast Notification */}
      {toastMessage && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-5 right-5 z-50 flex items-center gap-3 rounded-lg bg-[#18372C] text-white px-4 py-3 text-sm shadow-lg no-print"
        >
          <CheckCircle2 className="h-4 w-4 text-[#DCE6DA] shrink-0" />
          <span>{toastMessage}</span>
          <button
            type="button"
            onClick={clearToast}
            className="ml-2 text-[#DCE6DA] hover:text-white"
            aria-label="Dismiss notification"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      )}
    </div>
  );
}
