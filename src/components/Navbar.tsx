import {
  Gavel,
  Home,
  LogIn,
  LogOut,
  ScanSearch,
  Trophy,
  UserPlus,
  Wallet,
} from 'lucide-react';
import type { ActorRole } from '../types/tournament';
import { ROLE_META } from '../data/mockData';
import { type AuthUser, type PageKey, getAllowedPagesForRole } from '../utils/auth';

interface NavbarProps {
  currentUser: AuthUser | null;
  activeRole: ActorRole;
  activePage: PageKey;
  onSelectPage: (page: PageKey) => void;
  onOpenAuth: (mode: 'login' | 'register') => void;
  onLogout: () => void;
}

const PAGE_ITEMS: Array<{ key: PageKey; label: string; icon: typeof Home }> = [
  { key: 'home', label: 'Trang chủ', icon: Home },
  { key: 'tournaments', label: 'Giải đấu', icon: Trophy },
  { key: 'ai-referee', label: 'Trọng tài AI', icon: ScanSearch },
  { key: 'disputes', label: 'Khiếu nại', icon: Gavel },
  { key: 'prizes', label: 'Quỹ thưởng', icon: Wallet },
];

export function Navbar({
  currentUser,
  activeRole,
  activePage,
  onSelectPage,
  onOpenAuth,
  onLogout,
}: NavbarProps) {
  const roleInfo = ROLE_META[activeRole];
  const allowedPages = getAllowedPagesForRole(activeRole, currentUser !== null);
  const visiblePages = PAGE_ITEMS.filter((item) => allowedPages.includes(item.key));

  return (
    <header className="sticky top-0 z-50 border-b border-slate-800/80 bg-[#07090f]/90 backdrop-blur-xl">
      <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3 px-4 py-3 sm:px-6">
        {/* Brand */}
        <button
          type="button"
          onClick={() => onSelectPage('home')}
          className="flex items-center gap-3 text-left"
        >
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-cyan-500 to-violet-600 text-white shadow-lg shadow-cyan-500/20">
            <Trophy className="h-5 w-5" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="font-display text-lg font-bold tracking-tight text-white">
                AegisArena <span className="text-cyan-400">AI</span>
              </span>
            </div>
            <p className="text-[11px] text-slate-400">Esports &amp; AI Referee Platform</p>
          </div>
        </button>

        {/* Role-based Page Tabs */}
        <nav className="order-3 flex w-full items-center gap-1 overflow-x-auto pb-1 lg:order-2 lg:w-auto lg:pb-0">
          {visiblePages.map((item) => {
            const Icon = item.icon;
            const active = activePage === item.key;
            return (
              <button
                key={item.key}
                type="button"
                onClick={() => onSelectPage(item.key)}
                className={`inline-flex shrink-0 items-center gap-1.5 rounded-xl px-3 py-2 text-xs font-medium transition ${
                  active
                    ? 'bg-cyan-500/15 text-cyan-300 ring-1 ring-cyan-500/40'
                    : 'text-slate-300 hover:bg-slate-800/70 hover:text-white'
                }`}
              >
                <Icon className="h-3.5 w-3.5" />
                <span>{item.label}</span>
              </button>
            );
          })}
        </nav>

        {/* Auth Controls */}
        <div className="order-2 flex items-center gap-2 lg:order-3">
          {currentUser ? (
            <>
              <div className="flex items-center gap-2 rounded-xl border border-slate-800 bg-slate-900/90 px-2.5 py-1.5">
                <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-cyan-500/20 font-mono text-xs font-bold text-cyan-300">
                  {currentUser.avatarInitials}
                </div>
                <div className="hidden text-left sm:block">
                  <div className="text-xs font-semibold text-white">{currentUser.fullName}</div>
                  <div className="text-[10px] text-slate-400">{roleInfo.short}</div>
                </div>
              </div>

              <button
                type="button"
                onClick={onLogout}
                className="inline-flex items-center gap-1.5 rounded-xl border border-slate-700 bg-slate-900 px-3 py-2 text-xs font-medium text-slate-300 transition hover:border-rose-500/50 hover:text-rose-300"
              >
                <LogOut className="h-3.5 w-3.5" />
                <span className="hidden sm:inline">Đăng xuất</span>
              </button>
            </>
          ) : (
            <>
              <button
                type="button"
                onClick={() => onOpenAuth('login')}
                className="inline-flex items-center gap-1.5 rounded-xl border border-slate-700 bg-slate-900 px-3.5 py-2 text-xs font-semibold text-slate-200 transition hover:border-cyan-500/50 hover:text-white"
              >
                <LogIn className="h-3.5 w-3.5" />
                Đăng nhập
              </button>
              <button
                type="button"
                onClick={() => onOpenAuth('register')}
                className="inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-cyan-500 to-blue-600 px-3.5 py-2 text-xs font-semibold text-white shadow-lg shadow-cyan-500/20 transition hover:brightness-110"
              >
                <UserPlus className="h-3.5 w-3.5" />
                Đăng ký
              </button>
            </>
          )}
        </div>
      </div>
    </header>
  );
}
