import { useState } from 'react';
import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import {
  LayoutDashboard,
  BookOpen,
  Bookmark,
  CheckSquare,
  Bot,
  Code2,
  Trophy,
  FileText,
  User,
  ShieldCheck,
  Flame,
  Bell,
  Search,
  PanelLeftClose,
  PanelLeftOpen,
  Menu,
  X,
  LogOut,
  Terminal,
  ChevronDown,
} from 'lucide-react';
import { logoutUser } from '../features/auth/authSlice.js';

const NAV_ITEMS = [
  { label: 'Dashboard', to: '/dashboard', icon: LayoutDashboard },
  { label: 'MERN & CS Modules', to: '/learn', icon: BookOpen },
  { label: 'Revision Bookmarks', to: '/learn/bookmarks', icon: Bookmark },
  { label: 'MCQ & Placement Mocks', to: '/quizzes', icon: CheckSquare },
  { label: 'AI Mock Interview', to: '/interviews', icon: Bot },
  { label: 'Coding Lab', to: '/coding', icon: Code2 },
  { label: 'Campus Leaderboard', to: '/leaderboard', icon: Trophy },
  { label: 'Resume ATS Analyzer', to: '/resume-ats', icon: FileText },
  { label: 'Profile & Settings', to: '/profile', icon: User },
];

export default function DashboardLayout() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { user } = useSelector((state) => state.auth);
  const { overview } = useSelector((state) => state.dashboard);

  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [profileMenuOpen, setProfileMenuOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');

  const streak = overview?.metrics?.currentStreak ?? 0;

  const handleLogout = async () => {
    await dispatch(logoutUser());
    navigate('/login');
  };

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    if (!searchQuery.trim()) return;
    navigate(`/learn?q=${encodeURIComponent(searchQuery.trim())}`);
  };

  const renderNavLinks = (isMobile = false) => (
    <nav className="flex-1 space-y-1 px-3 py-4">
      {NAV_ITEMS.map(({ label, to, icon: Icon }) => (
        <NavLink
          key={to}
          to={to}
          onClick={() => isMobile && setMobileOpen(false)}
          className={({ isActive }) =>
            `flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors ${
              isActive
                ? 'bg-brand-purpleSoft text-purple-300 ring-1 ring-purple-500/25'
                : 'text-slate-400 hover:bg-slate-800/70 hover:text-slate-100'
            }`
          }
          title={collapsed && !isMobile ? label : undefined}
        >
          <Icon className="h-4 w-4 shrink-0" />
          {(!collapsed || isMobile) && <span className="truncate">{label}</span>}
        </NavLink>
      ))}

      {user?.role === 'admin' && (
        <div className="pt-4">
          {(!collapsed || isMobile) && (
            <p className="mb-1.5 px-3 text-[11px] font-semibold uppercase tracking-wider text-slate-500">
              Administration
            </p>
          )}
          <NavLink
            to="/admin"
            onClick={() => isMobile && setMobileOpen(false)}
            className={({ isActive }) =>
              `flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors ${
                isActive
                  ? 'bg-brand-blueSoft text-blue-300 ring-1 ring-blue-500/25'
                  : 'text-slate-400 hover:bg-slate-800/70 hover:text-slate-100'
              }`
            }
          >
            <ShieldCheck className="h-4 w-4 shrink-0" />
            {(!collapsed || isMobile) && <span className="truncate">Admin Console</span>}
          </NavLink>
        </div>
      )}
    </nav>
  );

  return (
    <div className="flex min-h-screen bg-navy-900 text-slate-100">
      {/* Desktop Sidebar */}
      <aside
        className={`no-print hidden flex-col border-r border-slate-800/80 bg-navy-950 transition-all duration-200 lg:flex ${
          collapsed ? 'w-[72px]' : 'w-64'
        }`}
      >
        <div className="flex h-16 items-center justify-between border-b border-slate-800/80 px-4">
          <NavLink to="/dashboard" className="flex items-center gap-2.5 overflow-hidden">
            <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-brand-purple/20 text-purple-400 ring-1 ring-purple-500/30">
              <Terminal className="h-4 w-4" />
            </div>
            {!collapsed && (
              <span className="truncate text-base font-semibold tracking-tight text-white">
                PrepForge <span className="text-purple-400">AI</span>
              </span>
            )}
          </NavLink>
          <button
            type="button"
            onClick={() => setCollapsed((c) => !c)}
            className="rounded-md p-1.5 text-slate-400 hover:bg-slate-800 hover:text-slate-200"
            aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
          >
            {collapsed ? (
              <PanelLeftOpen className="h-4 w-4" />
            ) : (
              <PanelLeftClose className="h-4 w-4" />
            )}
          </button>
        </div>

        {renderNavLinks(false)}

        <div className="border-t border-slate-800/80 p-3">
          <button
            type="button"
            onClick={handleLogout}
            className="flex w-full items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium text-slate-400 transition-colors hover:bg-rose-500/10 hover:text-rose-300"
            title={collapsed ? 'Sign out' : undefined}
          >
            <LogOut className="h-4 w-4 shrink-0" />
            {!collapsed && <span>Sign out</span>}
          </button>
        </div>
      </aside>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div
            className="fixed inset-0 bg-black/60 backdrop-blur-xs"
            onClick={() => setMobileOpen(false)}
          />
          <aside className="relative z-10 flex w-72 flex-col border-r border-slate-800 bg-navy-950">
            <div className="flex h-16 items-center justify-between border-b border-slate-800 px-4">
              <div className="flex items-center gap-2.5">
                <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-brand-purple/20 text-purple-400">
                  <Terminal className="h-4 w-4" />
                </div>
                <span className="text-base font-semibold text-white">
                  PrepForge <span className="text-purple-400">AI</span>
                </span>
              </div>
              <button
                type="button"
                onClick={() => setMobileOpen(false)}
                className="rounded-md p-1.5 text-slate-400 hover:bg-slate-800"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            {renderNavLinks(true)}
            <div className="border-t border-slate-800 p-3">
              <button
                type="button"
                onClick={handleLogout}
                className="flex w-full items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium text-slate-400 hover:bg-rose-500/10 hover:text-rose-300"
              >
                <LogOut className="h-4 w-4" />
                <span>Sign out</span>
              </button>
            </div>
          </aside>
        </div>
      )}

      {/* Main Content Column */}
      <div className="flex min-w-0 flex-1 flex-col">
        {/* Top Navbar */}
        <header className="no-print sticky top-0 z-30 flex h-16 items-center justify-between gap-4 border-b border-slate-800/80 bg-navy-900/90 px-4 backdrop-blur-md sm:px-6">
          <div className="flex flex-1 items-center gap-3">
            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              className="rounded-lg p-2 text-slate-400 hover:bg-slate-800 hover:text-white lg:hidden"
              aria-label="Open navigation menu"
            >
              <Menu className="h-5 w-5" />
            </button>

            <form onSubmit={handleSearchSubmit} className="relative hidden max-w-md flex-1 sm:block">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500" />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search MERN topics, DBMS, or coding problems..."
                className="w-full rounded-lg border border-slate-800 bg-navy-950/80 py-2 pl-9 pr-4 text-xs text-slate-200 placeholder-slate-500 focus:border-brand-purple focus:outline-none focus:ring-1 focus:ring-brand-purple/40"
              />
            </form>
          </div>

          <div className="flex items-center gap-2.5 sm:gap-3">
            <div
              className="inline-flex items-center gap-1.5 rounded-full border border-amber-500/30 bg-amber-500/10 px-2.5 py-1 text-xs font-medium text-amber-300"
              title="Current learning streak"
            >
              <Flame className="h-3.5 w-3.5 text-amber-400" />
              <span>{streak}d streak</span>
            </div>

            {/* Notifications */}
            <div className="relative">
              <button
                type="button"
                onClick={() => {
                  setNotifOpen((o) => !o);
                  setProfileMenuOpen(false);
                }}
                className="relative rounded-lg border border-slate-800 bg-navy-850 p-2 text-slate-400 hover:text-slate-100"
                aria-label="Notifications"
              >
                <Bell className="h-4 w-4" />
                <span className="absolute right-1.5 top-1.5 h-1.5 w-1.5 rounded-full bg-purple-400" />
              </button>

              {notifOpen && (
                <div className="absolute right-0 mt-2 w-72 rounded-xl border border-slate-800 bg-navy-850 p-3 shadow-xl">
                  <p className="text-xs font-semibold text-slate-200">Notifications</p>
                  <div className="mt-2 space-y-2 text-xs text-slate-400">
                    <div className="rounded-lg bg-navy-900/70 p-2.5">
                      <p className="font-medium text-slate-200">Daily Prep Goal Active</p>
                      <p className="mt-0.5 text-[11px] text-slate-400">
                        Complete today&apos;s targets to extend your {streak}-day streak.
                      </p>
                    </div>
                  </div>
                </div>
              )}
            </div>

            {/* Profile Dropdown */}
            <div className="relative">
              <button
                type="button"
                onClick={() => {
                  setProfileMenuOpen((o) => !o);
                  setNotifOpen(false);
                }}
                className="flex items-center gap-2 rounded-lg border border-slate-800 bg-navy-850 px-2.5 py-1.5 text-left hover:border-slate-700"
              >
                <div className="flex h-7 w-7 items-center justify-center rounded-full bg-brand-purpleSoft text-xs font-semibold text-purple-300">
                  {user?.fullName?.charAt(0)?.toUpperCase() || 'U'}
                </div>
                <div className="hidden sm:block">
                  <p className="max-w-[120px] truncate text-xs font-medium text-slate-200">
                    {user?.fullName}
                  </p>
                  <p className="text-[10px] text-slate-400 capitalize">{user?.role}</p>
                </div>
                <ChevronDown className="h-3.5 w-3.5 text-slate-500" />
              </button>

              {profileMenuOpen && (
                <div className="absolute right-0 mt-2 w-48 rounded-xl border border-slate-800 bg-navy-850 p-1.5 shadow-xl">
                  <button
                    type="button"
                    onClick={() => {
                      setProfileMenuOpen(false);
                      navigate('/profile');
                    }}
                    className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-xs text-slate-300 hover:bg-slate-800"
                  >
                    <User className="h-3.5 w-3.5" />
                    Profile & Settings
                  </button>
                  <button
                    type="button"
                    onClick={handleLogout}
                    className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-xs text-rose-400 hover:bg-rose-500/10"
                  >
                    <LogOut className="h-3.5 w-3.5" />
                    Sign out
                  </button>
                </div>
              )}
            </div>
          </div>
        </header>

        <main className="mx-auto w-full max-w-7xl flex-1 p-4 sm:p-6">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
