import { useMemo, useState, type ReactNode } from 'react';
import { NavLink, useLocation, useNavigate } from 'react-router-dom';
import {
  AlarmClock,
  BarChart3,
  CalendarCheck2,
  ChevronDown,
  Headset,
  Home,
  LogOut,
  Menu,
  Search,
  Settings,
  Sparkles,
  User,
  X,
} from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { AiraMascot } from '@/components/brand/AiraMascot';
import { HealthMateLogo } from '@/components/brand/HealthMateLogo';
import { LavenderBackdrop } from '@/components/layout/LavenderBackdrop';
import { LanguageDropdownPill } from '@/components/layout/LanguageSelector';
import { GlobalVoiceDock } from '@/components/voice/GlobalVoiceDock';
import { CATALOG_DOCTORS, CATALOG_HOSPITALS } from '@/data/hospitalCatalog';
import { useAuthStore } from '@/stores/authStore';
import { useVoiceControlStore } from '@/stores/voiceControlStore';

interface DashboardLayoutProps {
  children: ReactNode;
  userName?: string;
}

export function DashboardLayout({ children, userName }: DashboardLayoutProps) {
  const { t } = useTranslation();
  const { pathname } = useLocation();
  const navigate = useNavigate();
  const { profile, firebaseUser, role, logout } = useAuthStore();
  const { globalSearchQuery, setGlobalSearchQuery, setDockOpen } = useVoiceControlStore();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [userMenuOpen, setUserMenuOpen] = useState(false);
  const [searchFocused, setSearchFocused] = useState(false);

  const displayName =
    userName ||
    profile?.fullName?.split(' ')[0] ||
    firebaseUser?.displayName?.split(' ')[0] ||
    'Guest';

  const navItems = useMemo(
    () => [
      { to: '/home', label: 'Overview', icon: Home },
      { to: '/appointments', label: t('nav.appointments'), icon: CalendarCheck2 },
      { to: '/journey', label: 'Patients', icon: User },
      ...(role === 'staff' || role === 'admin'
        ? [{ to: '/staff', label: 'Live Calls', icon: Headset }]
        : [{ to: '/doctors', label: 'Live Calls', icon: Headset }]),
      { to: '/medicine-alarms', label: t('nav.medicineAlarms'), icon: AlarmClock },
      { to: '/settings', label: t('nav.settings'), icon: Settings },
      ...(role === 'admin' ? [{ to: '/admin', label: t('nav.admin'), icon: BarChart3 }] : []),
    ],
    [role, t],
  );

  const searchSuggestions = useMemo(() => {
    const q = globalSearchQuery.trim().toLowerCase();
    if (!q) return [];
    const docMatches = CATALOG_DOCTORS.filter(
      (d) => d.name.toLowerCase().includes(q) || d.specialty.toLowerCase().includes(q),
    )
      .slice(0, 3)
      .map((d) => ({
        label: `${d.name} • ${d.specialty}`,
        sub: d.hospitalName,
        to: `/appointments?doctorId=${d.id}`,
      }));
    const hospMatches = CATALOG_HOSPITALS.filter(
      (h) => h.name.toLowerCase().includes(q) || h.address.toLowerCase().includes(q),
    )
      .slice(0, 2)
      .map((h) => ({
        label: h.name,
        sub: h.address,
        to: `/doctors?hospitalId=${h.id}`,
      }));
    const routeMatches = navItems
      .filter((n) => n.label.toLowerCase().includes(q))
      .slice(0, 2)
      .map((n) => ({
        label: n.label,
        sub: 'Open page',
        to: n.to,
      }));
    return [...docMatches, ...hospMatches, ...routeMatches];
  }, [globalSearchQuery, navItems]);

  const handleLogout = async () => {
    setUserMenuOpen(false);
    await logout();
    navigate('/');
  };

  return (
    <LavenderBackdrop>
      <div className="min-h-screen flex flex-col lg:flex-row">
        {/* Frosted Lavender Glass Sidebar matched to reference picture */}
        <aside className="hidden lg:flex lg:w-[272px] lg:flex-col lg:justify-between hm-sidebar-glass px-3.5 py-5 shrink-0 shadow-soft relative overflow-hidden">
          <div className="space-y-7 relative z-10">
            <div className="flex items-center justify-between gap-1.5 pt-0.5 px-1">
              <HealthMateLogo variant="dark" showTagline={false} compact={false} />
              <span className="rounded-md bg-emerald-100/90 px-2 py-0.5 text-[11px] font-semibold text-emerald-700 shrink-0">
                Hospital
              </span>
            </div>

            <nav className="space-y-1.5" aria-label="Primary Navigation">
              {navItems.map((item) => {
                const Icon = item.icon;
                return (
                  <NavLink
                    key={item.to}
                    to={item.to}
                    className={({ isActive }) =>
                      `flex items-center gap-3 rounded-full px-4 py-2.5 text-[14px] font-medium transition-all ${
                        isActive
                          ? 'bg-gradient-to-r from-[#E6E0FF] via-[#F2EEFF] to-[#EAE5FF] text-primary-dark font-semibold shadow-[0_6px_18px_-6px_rgba(91,91,240,0.28)] border border-white'
                          : 'text-slate-600 hover:bg-white/55 hover:text-primary-dark'
                      }`
                    }
                  >
                    {({ isActive }) => (
                      <>
                        <Icon
                          className={`h-[18px] w-[18px] shrink-0 ${
                            isActive ? 'text-primary' : 'text-slate-500'
                          }`}
                        />
                        <span className="truncate">{item.label}</span>
                      </>
                    )}
                  </NavLink>
                );
              })}
            </nav>
          </div>

          {/* Seamless floating Nurse Mascot + WebPilot Health signature footer (matches reference picture) */}
          <div className="relative pt-6 pb-2 flex flex-col items-center z-10">
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -bottom-10 inset-x-0 h-44 rounded-full bg-gradient-to-t from-[#DCD3FF]/65 via-[#EAE4FF]/40 to-transparent blur-xl"
            />
            <button
              type="button"
              onClick={() => {
                if (pathname === '/home') {
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                } else {
                  setDockOpen(true);
                }
              }}
              className="relative flex flex-col items-center group focus:outline-none"
              aria-label="Open Hospital Receptionist Assistant"
            >
              <AiraMascot size="md" variant="nurse" className="!w-32 !h-32 drop-shadow-lg group-hover:scale-105 transition-transform" />
              <div className="font-display text-[17px] font-bold tracking-tight text-primary-dark -mt-1">
                WebPilot Health
              </div>
              <svg viewBox="0 0 120 10" className="w-24 h-2.5 mt-0.5 text-primary/40" fill="none" aria-hidden="true">
                <path
                  d="M4 6 Q 35 1, 60 5 T 116 4"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                />
              </svg>
            </button>
          </div>
        </aside>

        {/* Mobile Drawer */}
        {mobileOpen && (
          <div className="fixed inset-0 z-50 lg:hidden flex">
            <div
              className="fixed inset-0 bg-slate-900/35 backdrop-blur-xs"
              onClick={() => setMobileOpen(false)}
            />
            <aside className="relative z-10 w-68 max-w-[82vw] hm-sidebar-glass p-5 flex flex-col justify-between shadow-2xl">
              <div className="space-y-5">
                <div className="flex items-center justify-between">
                  <HealthMateLogo variant="dark" showTagline={false} />
                  <button
                    type="button"
                    onClick={() => setMobileOpen(false)}
                    aria-label="Close navigation menu"
                    className="rounded-full p-2 text-primary-dark hover:bg-white/70"
                  >
                    <X className="h-5 w-5" />
                  </button>
                </div>

                <nav className="space-y-1">
                  {navItems.map((item) => {
                    const Icon = item.icon;
                    return (
                      <NavLink
                        key={item.to}
                        to={item.to}
                        onClick={() => setMobileOpen(false)}
                        className={({ isActive }) =>
                          `flex items-center gap-3 rounded-2xl px-3.5 py-2.5 text-sm font-medium transition ${
                            isActive
                              ? 'bg-white text-primary-dark font-semibold shadow-soft'
                              : 'text-slate-600 hover:bg-white/60'
                          }`
                        }
                      >
                        <Icon className="h-4 w-4 text-primary" />
                        <span>{item.label}</span>
                      </NavLink>
                    );
                  })}
                </nav>
              </div>

              <button
                type="button"
                onClick={() => void handleLogout()}
                className="flex items-center gap-2 rounded-2xl border border-lavender-200 bg-white/80 px-4 py-2.5 text-sm font-semibold text-slate-700"
              >
                <LogOut className="h-4 w-4" />
                <span>{t('nav.logout')}</span>
              </button>
            </aside>
          </div>
        )}

        <div className="flex-1 flex flex-col min-w-0 pb-20 lg:pb-6">
          {/* Top Bar matching reference: Search pill + System Operational + Language + Profile */}
          <header className="flex flex-wrap items-center justify-between gap-3 px-4 sm:px-8 pt-4 pb-2">
            <div className="flex items-center gap-3 lg:hidden">
              <button
                type="button"
                onClick={() => setMobileOpen(true)}
                aria-label="Open navigation menu"
                className="rounded-xl bg-white/85 p-2 text-primary-dark shadow-sm border border-lavender-200"
              >
                <Menu className="h-5 w-5" />
              </button>
              <HealthMateLogo showTagline={false} />
            </div>

            {/* Global Search Pill */}
            <div className="relative flex-1 max-w-lg min-w-[220px]">
              <div className="flex items-center gap-2 rounded-full border border-white bg-white/90 px-4 py-2 shadow-sm focus-within:border-primary/40 transition">
                <Search className="h-4 w-4 text-slate-400 shrink-0" />
                <input
                  type="text"
                  value={globalSearchQuery}
                  onFocus={() => setSearchFocused(true)}
                  onBlur={() => window.setTimeout(() => setSearchFocused(false), 180)}
                  onChange={(e) => setGlobalSearchQuery(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' && searchSuggestions[0]) {
                      navigate(searchSuggestions[0].to);
                      setSearchFocused(false);
                    }
                  }}
                  placeholder="Search doctors, appointments, or conversations..."
                  aria-label="Global app search"
                  className="w-full bg-transparent text-xs sm:text-sm text-slate-700 placeholder:text-slate-400 focus:outline-none"
                />
                {globalSearchQuery && (
                  <button
                    type="button"
                    onClick={() => setGlobalSearchQuery('')}
                    aria-label="Clear search"
                    className="text-slate-400 hover:text-slate-600"
                  >
                    <X className="h-3.5 w-3.5" />
                  </button>
                )}
              </div>

              {searchFocused && searchSuggestions.length > 0 && (
                <div className="absolute left-0 right-0 mt-2 rounded-2xl border border-lavender-200 bg-white p-1.5 shadow-xl z-50">
                  {searchSuggestions.map((item) => (
                    <button
                      key={`${item.to}-${item.label}`}
                      type="button"
                      onMouseDown={() => {
                        navigate(item.to);
                        setSearchFocused(false);
                      }}
                      className="flex w-full flex-col rounded-xl px-3 py-2 text-left hover:bg-lavender-50 transition"
                    >
                      <span className="text-xs font-semibold text-primary-dark">{item.label}</span>
                      <span className="text-[11px] text-slate-500">{item.sub}</span>
                    </button>
                  ))}
                </div>
              )}
            </div>

            <div className="flex items-center gap-2.5 ml-auto">
              <div className="hidden xl:inline-flex items-center gap-1.5 rounded-full bg-emerald-100/90 border border-emerald-200/80 px-3 py-1.5 text-xs font-semibold text-emerald-700">
                <span className="h-2 w-2 rounded-full bg-emerald-500 animate-pulse" />
                <span>System Operational</span>
              </div>

              <div className="hidden sm:block">
                <LanguageDropdownPill />
              </div>

              <div className="relative">
                <button
                  type="button"
                  onClick={() => setUserMenuOpen((o) => !o)}
                  aria-expanded={userMenuOpen}
                  className="inline-flex items-center gap-2.5 rounded-full border border-white bg-white/90 pl-1.5 pr-3 py-1 text-left shadow-sm hover:border-primary/40 transition"
                >
                  <span className="flex h-8 w-8 items-center justify-center rounded-full bg-gradient-to-br from-primary-light to-primary text-white text-xs font-bold">
                    {displayName.slice(0, 1).toUpperCase()}
                  </span>
                  <div className="leading-tight hidden sm:block">
                    <div className="text-xs font-bold text-primary-dark">Hi, {displayName}</div>
                    <div className="text-[10px] text-slate-500">
                      {role === 'admin' || role === 'staff'
                        ? 'Hospital Operations'
                        : 'Patient Care'}
                    </div>
                  </div>
                  <ChevronDown className="h-3.5 w-3.5 text-slate-400" />
                </button>

                {userMenuOpen && (
                  <div className="absolute right-0 mt-2 w-48 rounded-2xl border border-lavender-200 bg-white p-1.5 shadow-xl z-50">
                    <button
                      type="button"
                      onClick={() => {
                        setUserMenuOpen(false);
                        navigate('/settings');
                      }}
                      className="flex w-full items-center gap-2 rounded-xl px-3 py-2 text-sm text-slate-700 hover:bg-lavender-50"
                    >
                      <User className="h-4 w-4 text-primary" />
                      <span>Profile & Settings</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setUserMenuOpen(false);
                        navigate('/settings');
                      }}
                      className="flex w-full items-center gap-2 rounded-xl px-3 py-2 text-sm text-slate-700 hover:bg-lavender-50"
                    >
                      <Sparkles className="h-4 w-4 text-primary" />
                      <span>Receptionist LLM Engine</span>
                    </button>
                    <hr className="my-1 border-lavender-100" />
                    <button
                      type="button"
                      onClick={() => void handleLogout()}
                      className="flex w-full items-center gap-2 rounded-xl px-3 py-2 text-sm text-rose-600 hover:bg-rose-50"
                    >
                      <LogOut className="h-4 w-4" />
                      <span>{t('nav.logout')}</span>
                    </button>
                  </div>
                )}
              </div>
            </div>
          </header>

          <main className="flex-1 px-4 sm:px-8 py-4 max-w-6xl w-full mx-auto">{children}</main>

          <footer className="px-4 sm:px-8 pt-2 pb-4 text-center text-xs text-slate-500">
            {t('disclaimer')}
          </footer>
        </div>

        {/* Mobile bottom nav */}
        <nav
          className="fixed bottom-0 inset-x-0 z-30 lg:hidden bg-white/95 backdrop-blur-md text-primary-dark border-t border-lavender-200 flex items-center justify-around py-2 px-1"
          aria-label="Mobile Navigation"
        >
          {navItems.slice(0, 5).map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.to}
                to={item.to}
                className={({ isActive }) =>
                  `flex flex-col items-center gap-0.5 rounded-xl px-2 py-1.5 text-[10px] font-medium transition ${
                    isActive ? 'text-white bg-primary' : 'text-slate-600'
                  }`
                }
              >
                <Icon className="h-4 w-4" />
                <span className="whitespace-nowrap">{item.label}</span>
              </NavLink>
            );
          })}
        </nav>
      </div>
      {pathname !== '/home' && <GlobalVoiceDock />}
    </LavenderBackdrop>
  );
}
