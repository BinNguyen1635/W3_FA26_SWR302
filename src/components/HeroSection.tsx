import {
  Activity,
  ArrowRight,
  Bot,
  CheckCircle2,
  Cpu,
  ShieldAlert,
  Sparkles,
  Zap,
} from 'lucide-react';
import type { ActorRole, TournamentConfig } from '../types/tournament';
import { ROLE_META, formatVND } from '../data/mockData';
import type { PageKey } from '../utils/auth';

interface HeroSectionProps {
  tournament: TournamentConfig;
  activeRole: ActorRole;
  isAuthenticated: boolean;
  approvedTeamsCount: number;
  onNavigate: (page: PageKey) => void;
  onOpenAuth: (mode: 'login' | 'register') => void;
}

export function HeroSection({
  tournament,
  activeRole,
  isAuthenticated,
  approvedTeamsCount,
  onNavigate,
  onOpenAuth,
}: HeroSectionProps) {
  const roleInfo = ROLE_META[activeRole];

  const primaryAction = () => {
    if (!isAuthenticated) {
      onOpenAuth('login');
      return;
    }
    if (activeRole === 'organizer' || activeRole === 'captain') {
      onNavigate('tournaments');
    } else if (activeRole === 'ai_referee') {
      onNavigate('ai-referee');
    } else {
      onNavigate('tournaments');
    }
  };

  return (
    <section className="relative overflow-hidden border-b border-slate-800/80 bg-esports-grid">
      <div className="pointer-events-none absolute -top-24 left-1/4 h-80 w-80 rounded-full bg-cyan-500/10 blur-[110px]" />
      <div className="pointer-events-none absolute -bottom-24 right-1/4 h-80 w-80 rounded-full bg-violet-600/15 blur-[110px]" />

      <div className="mx-auto grid max-w-7xl gap-10 px-4 py-14 sm:px-6 lg:grid-cols-12 lg:items-center lg:py-20">
        <div className="space-y-6 lg:col-span-7">
          <div className="flex flex-wrap items-center gap-2.5">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-cyan-500/30 bg-cyan-500/10 px-3 py-1 text-xs font-semibold text-cyan-300">
              <Sparkles className="h-3.5 w-3.5" />
              AI Referee Agent • OCR &amp; Tracker Active
            </span>
            <span
              className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-medium ${roleInfo.badgeClass}`}
            >
              {isAuthenticated ? `Vai trò: ${roleInfo.label}` : 'Chế độ: Khách tham quan'}
            </span>
          </div>

          <h1 className="font-display text-3xl font-bold leading-tight tracking-tight text-white sm:text-5xl">
            Nền tảng Giải đấu Esports Cộng đồng tích hợp{' '}
            <span className="bg-gradient-to-r from-cyan-400 via-sky-300 to-violet-400 bg-clip-text text-transparent">
              Trọng tài AI
            </span>
          </h1>

          <p className="max-w-2xl text-base leading-relaxed text-slate-300 sm:text-lg">
            Tự động hóa quản lý giải đấu, đăng ký đội, phòng thi đấu, xác minh kết quả bằng{' '}
            <strong className="text-white">Tracker in-game + OCR</strong>, xử lý khiếu nại và giải ngân quỹ thưởng minh bạch.
          </p>

          {/* Active Tournament Card */}
          <div className="glass-panel flex flex-wrap items-center justify-between gap-4 rounded-2xl p-4">
            <div>
              <div className="flex items-center gap-2 text-xs font-medium text-emerald-400">
                <span className="h-2 w-2 animate-pulse rounded-full bg-emerald-400" />
                Giải đấu nổi bật: {tournament.game} • {tournament.format}
              </div>
              <div className="mt-1 font-display text-base font-bold text-white">
                {tournament.name}
              </div>
              <div className="mt-1 flex flex-wrap gap-4 text-xs text-slate-400">
                <span>
                  Quỹ thưởng:{' '}
                  <strong className="text-amber-300">{formatVND(tournament.prizePool)}</strong>
                </span>
                <span>
                  Lệ phí:{' '}
                  <strong className="text-slate-200">{formatVND(tournament.entryFee)}/đội</strong>
                </span>
                <span>
                  Đội đã duyệt:{' '}
                  <strong className="text-cyan-300">
                    {approvedTeamsCount}/{tournament.maxTeams}
                  </strong>
                </span>
              </div>
            </div>

            <button
              type="button"
              onClick={primaryAction}
              className="inline-flex items-center gap-2 rounded-xl bg-cyan-500 px-4 py-2.5 text-sm font-semibold text-slate-950 transition hover:bg-cyan-400"
            >
              {!isAuthenticated
                ? 'Đăng nhập để tham gia'
                : activeRole === 'organizer'
                  ? 'Quản lý Giải đấu'
                  : activeRole === 'captain'
                    ? 'Đăng ký & Thi đấu'
                    : activeRole === 'ai_referee'
                      ? 'Mở Bảng Trọng tài AI'
                      : 'Xem Nhánh đấu & BXH'}
              <ArrowRight className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* Right AI Referee Telemetry Card */}
        <div className="lg:col-span-5">
          <div className="glass-panel glow-cyan rounded-2xl p-5 sm:p-6">
            <div className="flex items-center justify-between border-b border-slate-800 pb-4">
              <div className="flex items-center gap-2.5">
                <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-violet-500/20 text-violet-300 ring-1 ring-violet-500/40">
                  <Bot className="h-5 w-5" />
                </div>
                <div>
                  <h2 className="font-display text-sm font-bold text-white">
                    AI Referee Telemetry
                  </h2>
                  <p className="text-xs text-slate-400">OCR/Computer Vision + Tracker API</p>
                </div>
              </div>
              <span className="rounded-md bg-emerald-500/15 px-2 py-1 font-mono text-[11px] font-semibold text-emerald-300">
                ONLINE 99.5%
              </span>
            </div>

            <div className="mt-4 grid grid-cols-2 gap-3">
              <div className="rounded-xl border border-slate-800/90 bg-slate-900/70 p-3.5">
                <div className="flex items-center gap-1.5 text-xs text-slate-400">
                  <Cpu className="h-3.5 w-3.5 text-cyan-400" />
                  Xử lý OCR/CV
                </div>
                <div className="mt-1 font-display text-xl font-bold text-white">5–10 giây</div>
                <div className="text-[11px] text-slate-500">Mỗi ảnh bảng điểm</div>
              </div>

              <div className="rounded-xl border border-slate-800/90 bg-slate-900/70 p-3.5">
                <div className="flex items-center gap-1.5 text-xs text-slate-400">
                  <Zap className="h-3.5 w-3.5 text-amber-400" />
                  Đồng bộ BXH
                </div>
                <div className="mt-1 font-display text-xl font-bold text-white">&lt; 1 giây</div>
                <div className="text-[11px] text-slate-500">Sub-second real-time</div>
              </div>

              <div className="rounded-xl border border-slate-800/90 bg-slate-900/70 p-3.5">
                <div className="flex items-center gap-1.5 text-xs text-slate-400">
                  <Activity className="h-3.5 w-3.5 text-emerald-400" />
                  Giảm tải giám sát
                </div>
                <div className="mt-1 font-display text-xl font-bold text-white">~80%</div>
                <div className="text-[11px] text-slate-500">So với thủ công</div>
              </div>

              <div className="rounded-xl border border-slate-800/90 bg-slate-900/70 p-3.5">
                <div className="flex items-center gap-1.5 text-xs text-slate-400">
                  <ShieldAlert className="h-3.5 w-3.5 text-rose-400" />
                  Chống giả mạo
                </div>
                <div className="mt-1 font-display text-xl font-bold text-white">AES-256</div>
                <div className="text-[11px] text-slate-500">Hash fingerprint + TLS</div>
              </div>
            </div>

            <div className="mt-4 rounded-xl border border-slate-800 bg-slate-950/70 p-3.5 text-xs">
              <div className="mb-2 font-semibold text-slate-300">
                Cơ chế Xác minh Công bằng
              </div>
              <div className="space-y-1.5 text-slate-400">
                <div className="flex items-center gap-2">
                  <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-emerald-400" />
                  <span>Dữ liệu đồng nhất → Tự động cập nhật nhánh đấu.</span>
                </div>
                <div className="flex items-center gap-2">
                  <ShieldAlert className="h-3.5 w-3.5 shrink-0 text-amber-400" />
                  <span>Phát hiện vi phạm → Trọng tài người xác nhận trước khi xử phạt.</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
