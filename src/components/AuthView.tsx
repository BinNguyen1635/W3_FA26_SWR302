import { useEffect, useState } from 'react';
import {
  ArrowLeft,
  Bot,
  Eye,
  EyeOff,
  ShieldCheck,
  Sparkles,
  Trophy,
  Users,
} from 'lucide-react';
import type { ActorRole } from '../types/tournament';
import { DEMO_ACCOUNTS, type AuthUser } from '../utils/auth';

interface AuthViewProps {
  initialMode?: 'login' | 'register';
  onAuthSuccess: (user: AuthUser, keepLoggedIn: boolean) => void;
  onBackHome: () => void;
}

const SHOWCASE_SLIDES = [
  {
    badge: 'AI REFEREE AGENT v2.4',
    title: 'Xác minh kết quả bằng OCR & Tracker trong 5–10 giây',
    desc: 'Tự động trích xuất tỷ số, KDA, đối soát rank & lịch sử đấu in-game để phát hiện smurf/gian lận và giảm 80% tải giám sát.',
    stats: [
      { label: 'Độ chính xác OCR', value: '99.2%' },
      { label: 'Đồng bộ Bracket', value: '< 1 giây' },
    ],
    accent: 'from-cyan-500/25 via-slate-900 to-violet-600/25',
  },
  {
    badge: 'HUMAN-IN-THE-LOOP',
    title: 'Công bằng tuyệt đối với quy trình Trọng tài kép',
    desc: 'Khi phát hiện vi phạm, AI đề xuất Disqualify và Trọng tài con người kiểm tra lại trước khi nhấn Confirm thi hành.',
    stats: [
      { label: 'Bảo mật dữ liệu', value: 'AES-256' },
      { label: 'Cam kết Uptime', value: '99.5%' },
    ],
    accent: 'from-violet-500/25 via-slate-900 to-emerald-600/20',
  },
  {
    badge: 'AUTO BRACKET & PAYOUT',
    title: 'Từ bốc thăm ngẫu nhiên đến giải ngân quỹ thưởng minh bạch',
    desc: 'Tự động thu lệ phí, sinh sơ đồ nhánh đấu, cấp Lobby ID/Pass và tính toán giải ngân cho các đội đoạt giải sau Chung kết.',
    stats: [
      { label: 'Tải đồng thời', value: '10,000+' },
      { label: 'Broadcast API', value: 'Live Overlay' },
    ],
    accent: 'from-amber-500/20 via-slate-900 to-cyan-600/25',
  },
];

function GoogleIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true">
      <path
        fill="#EA4335"
        d="M12 10.2v3.9h5.5c-.2 1.3-1.5 3.8-5.5 3.8-3.3 0-6-2.7-6-6s2.7-6 6-6c1.9 0 3.1.8 3.9 1.5l2.7-2.6C16.9 3.2 14.7 2.2 12 2.2 6.6 2.2 2.2 6.6 2.2 12s4.4 9.8 9.8 9.8c5.7 0 9.4-4 9.4-9.6 0-.6-.1-1.1-.2-1.6H12z"
      />
    </svg>
  );
}

export function AuthView({
  initialMode = 'login',
  onAuthSuccess,
  onBackHome,
}: AuthViewProps) {
  const [mode, setMode] = useState<'login' | 'register'>(initialMode);
  const [slideIdx, setSlideIdx] = useState(0);
  const [showPass, setShowPass] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Login fields
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [keepLoggedIn, setKeepLoggedIn] = useState(true);

  // Register fields
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [registerRole, setRegisterRole] = useState<'captain' | 'viewer'>('captain');

  useEffect(() => {
    const timer = setInterval(() => {
      setSlideIdx((curr) => (curr + 1) % SHOWCASE_SLIDES.length);
    }, 10000);
    return () => clearInterval(timer);
  }, []);

  const makeUser = (fullName: string, userEmail: string, role: ActorRole): AuthUser => {
    const parts = fullName.trim().split(/\s+/);
    const initials =
      parts.length >= 2
        ? `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase()
        : fullName.slice(0, 2).toUpperCase();
    return {
      id: `user-${Date.now()}`,
      fullName,
      email: userEmail,
      role,
      avatarInitials: initials || 'AA',
    };
  };

  const handleLoginSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    const normalizedEmail = email.trim().toLowerCase();
    if (!normalizedEmail || !password) {
      setError('Vui lòng nhập đầy đủ Email và Mật khẩu.');
      return;
    }

    const demoMatch = DEMO_ACCOUNTS.find((acc) => acc.email === normalizedEmail);
    if (demoMatch) {
      if (password !== demoMatch.password) {
        setError('Mật khẩu tài khoản demo không đúng (mặc định: Aegis2026!).');
        return;
      }
      onAuthSuccess(makeUser(demoMatch.fullName, demoMatch.email, demoMatch.role), keepLoggedIn);
      return;
    }

    // Fallback for newly registered or custom email
    if (password.length < 6) {
      setError('Mật khẩu phải có ít nhất 6 ký tự.');
      return;
    }
    const inferredRole: ActorRole = normalizedEmail.includes('org')
      ? 'organizer'
      : normalizedEmail.includes('ai')
        ? 'ai_referee'
        : 'captain';
    onAuthSuccess(
      makeUser(normalizedEmail.split('@')[0], normalizedEmail, inferredRole),
      keepLoggedIn
    );
  };

  const handleRegisterSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    if (!firstName.trim() || !lastName.trim() || !email.trim()) {
      setError('Vui lòng nhập đầy đủ Họ, Tên và Email.');
      return;
    }
    if (password.length < 8 || password.length > 64) {
      setError('Mật khẩu phải từ 8 đến 64 ký tự.');
      return;
    }
    if (password !== confirmPassword) {
      setError('Mật khẩu xác nhận không khớp.');
      return;
    }
    const fullName = `${firstName.trim()} ${lastName.trim()}`;
    onAuthSuccess(makeUser(fullName, email.trim().toLowerCase(), registerRole), keepLoggedIn);
  };

  const handleQuickDemo = (acc: (typeof DEMO_ACCOUNTS)[number]) => {
    onAuthSuccess(makeUser(acc.fullName, acc.email, acc.role), true);
  };

  const activeSlide = SHOWCASE_SLIDES[slideIdx];

  return (
    <div className="min-h-screen bg-[#07090f] text-slate-100 lg:grid lg:grid-cols-12">
      {/* Left Column: Auth Form (44%) */}
      <div className="flex flex-col justify-between px-6 py-8 sm:px-12 lg:col-span-5 lg:px-14">
        <div>
          <button
            type="button"
            onClick={onBackHome}
            className="inline-flex items-center gap-2 text-xs font-medium text-slate-400 transition hover:text-cyan-300"
          >
            <ArrowLeft className="h-4 w-4" />
            Quay lại Trang chủ
          </button>

          {/* Logo & Title */}
          <div className="mt-8">
            <div className="flex items-center gap-2.5">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-cyan-500 to-violet-600 text-white shadow-lg shadow-cyan-500/20">
                <Trophy className="h-5 w-5" />
              </div>
              <span className="font-display text-xl font-bold text-white">
                AegisArena <span className="text-cyan-400">AI</span>
              </span>
            </div>

            <h1 className="mt-6 font-display text-3xl font-bold tracking-tight text-white">
              {mode === 'login' ? 'Đăng nhập hệ thống' : 'Tạo tài khoản mới'}
            </h1>
            <p className="mt-1.5 text-sm text-slate-400">
              {mode === 'login'
                ? 'Đăng nhập để truy cập đúng không gian làm việc theo vai trò của bạn.'
                : 'Tham gia giải đấu Esports cộng đồng tích hợp Trọng tài AI.'}
            </p>
          </div>

          {/* Google Sign-In */}
          <button
            type="button"
            onClick={() =>
              onAuthSuccess(
                makeUser('Google Captain', 'captain.google@aegisarena.ai', 'captain'),
                true
              )
            }
            className="mt-6 flex h-11 w-full items-center justify-center gap-2.5 rounded-xl border border-slate-700 bg-slate-900/80 text-sm font-medium text-slate-100 transition hover:border-slate-500 hover:bg-slate-800"
          >
            <GoogleIcon />
            <span>
              {mode === 'login' ? 'Đăng nhập với Google' : 'Đăng ký nhanh với Google'}
            </span>
          </button>

          <div className="my-5 flex items-center text-xs text-slate-500">
            <div className="flex-1 border-b border-slate-800" />
            <span className="px-3">hoặc</span>
            <div className="flex-1 border-b border-slate-800" />
          </div>

          {error && (
            <div className="mb-4 rounded-xl border border-rose-500/40 bg-rose-500/10 px-3.5 py-2.5 text-xs text-rose-300">
              {error}
            </div>
          )}

          {mode === 'login' ? (
            <form onSubmit={handleLoginSubmit} className="space-y-4">
              <div>
                <label className="mb-1.5 block text-xs font-medium text-slate-300">Email</label>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="organizer@aegisarena.ai"
                  className="h-11 w-full rounded-xl border border-slate-700 bg-slate-900/90 px-3.5 text-sm text-white outline-none transition focus:border-cyan-500"
                />
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-medium text-slate-300">Mật khẩu</label>
                <div className="relative">
                  <input
                    type={showPass ? 'text' : 'password'}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="••••••••••••"
                    className="h-11 w-full rounded-xl border border-slate-700 bg-slate-900/90 px-3.5 pr-10 text-sm text-white outline-none transition focus:border-cyan-500"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPass((v) => !v)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-200"
                  >
                    {showPass ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                </div>
              </div>

              <label className="flex items-center gap-2 text-xs text-slate-300">
                <input
                  type="checkbox"
                  checked={keepLoggedIn}
                  onChange={(e) => setKeepLoggedIn(e.target.checked)}
                  className="rounded border-slate-600 bg-slate-900 text-cyan-500"
                />
                Duy trì đăng nhập
              </label>

              <button
                type="submit"
                className="h-11 w-full rounded-xl bg-gradient-to-r from-cyan-500 to-blue-600 text-sm font-semibold text-white shadow-lg shadow-cyan-500/20 transition hover:brightness-110"
              >
                Đăng nhập
              </button>

              {/* Quick Demo Login by Role */}
              <div className="rounded-xl border border-slate-800 bg-slate-900/60 p-3.5">
                <div className="mb-2 text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                  Đăng nhập nhanh theo Vai trò (Demo)
                </div>
                <div className="grid grid-cols-2 gap-2">
                  {DEMO_ACCOUNTS.map((acc) => (
                    <button
                      key={acc.role}
                      type="button"
                      onClick={() => handleQuickDemo(acc)}
                      className="flex items-center gap-2 rounded-lg border border-slate-800 bg-slate-950/80 px-2.5 py-2 text-left text-xs transition hover:border-cyan-500/50 hover:text-cyan-300"
                    >
                      {acc.role === 'organizer' && <ShieldCheck className="h-3.5 w-3.5 text-amber-400" />}
                      {acc.role === 'captain' && <Users className="h-3.5 w-3.5 text-cyan-400" />}
                      {acc.role === 'ai_referee' && <Bot className="h-3.5 w-3.5 text-violet-400" />}
                      {acc.role === 'viewer' && <Sparkles className="h-3.5 w-3.5 text-emerald-400" />}
                      <span className="font-medium">{acc.label}</span>
                    </button>
                  ))}
                </div>
              </div>
            </form>
          ) : (
            <form onSubmit={handleRegisterSubmit} className="space-y-3.5">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="mb-1 block text-xs font-medium text-slate-300">Họ</label>
                  <input
                    value={firstName}
                    onChange={(e) => setFirstName(e.target.value)}
                    placeholder="Nguyễn"
                    className="h-10 w-full rounded-xl border border-slate-700 bg-slate-900/90 px-3 text-sm text-white outline-none focus:border-cyan-500"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-medium text-slate-300">Tên</label>
                  <input
                    value={lastName}
                    onChange={(e) => setLastName(e.target.value)}
                    placeholder="Minh"
                    className="h-10 w-full rounded-xl border border-slate-700 bg-slate-900/90 px-3 text-sm text-white outline-none focus:border-cyan-500"
                  />
                </div>
              </div>

              <div>
                <label className="mb-1 block text-xs font-medium text-slate-300">Email</label>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="player@aegisarena.ai"
                  className="h-10 w-full rounded-xl border border-slate-700 bg-slate-900/90 px-3 text-sm text-white outline-none focus:border-cyan-500"
                />
              </div>

              <div>
                <label className="mb-1 block text-xs font-medium text-slate-300">
                  Vai trò tham gia
                </label>
                <select
                  value={registerRole}
                  onChange={(e) => setRegisterRole(e.target.value as 'captain' | 'viewer')}
                  className="h-10 w-full rounded-xl border border-slate-700 bg-slate-900/90 px-3 text-sm text-white outline-none focus:border-cyan-500"
                >
                  <option value="captain">Đội trưởng / Vận động viên</option>
                  <option value="viewer">Khán giả / Cộng đồng</option>
                </select>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="mb-1 block text-xs font-medium text-slate-300">
                    Mật khẩu (8–64 ký tự)
                  </label>
                  <input
                    type={showPass ? 'text' : 'password'}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="••••••••"
                    className="h-10 w-full rounded-xl border border-slate-700 bg-slate-900/90 px-3 text-sm text-white outline-none focus:border-cyan-500"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-medium text-slate-300">
                    Xác nhận mật khẩu
                  </label>
                  <input
                    type={showPass ? 'text' : 'password'}
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    placeholder="••••••••"
                    className="h-10 w-full rounded-xl border border-slate-700 bg-slate-900/90 px-3 text-sm text-white outline-none focus:border-cyan-500"
                  />
                </div>
              </div>

              <label className="flex items-center gap-2 text-xs text-slate-300">
                <input
                  type="checkbox"
                  checked={keepLoggedIn}
                  onChange={(e) => setKeepLoggedIn(e.target.checked)}
                  className="rounded border-slate-600 bg-slate-900 text-cyan-500"
                />
                Duy trì đăng nhập
              </label>

              <button
                type="submit"
                className="h-11 w-full rounded-xl bg-gradient-to-r from-cyan-500 to-blue-600 text-sm font-semibold text-white shadow-lg shadow-cyan-500/20 transition hover:brightness-110"
              >
                Đăng ký tài khoản
              </button>
            </form>
          )}
        </div>

        {/* Footer Switch */}
        <div className="mt-6 border-t border-slate-800/80 pt-5 text-center text-xs text-slate-400">
          {mode === 'login' ? (
            <>
              Chưa có tài khoản?{' '}
              <button
                type="button"
                onClick={() => {
                  setMode('register');
                  setError(null);
                }}
                className="font-semibold text-cyan-400 underline hover:text-cyan-300"
              >
                Đăng ký ngay
              </button>
            </>
          ) : (
            <>
              Đã có tài khoản?{' '}
              <button
                type="button"
                onClick={() => {
                  setMode('login');
                  setError(null);
                }}
                className="font-semibold text-cyan-400 underline hover:text-cyan-300"
              >
                Đăng nhập
              </button>
            </>
          )}
        </div>
      </div>

      {/* Right Column: Showcase Banner (56%) */}
      <div className="hidden p-5 lg:col-span-7 lg:flex">
        <div
          className={`relative flex w-full flex-col justify-between overflow-hidden rounded-3xl border border-slate-800 bg-gradient-to-br ${activeSlide.accent} p-10`}
        >
          <div className="bg-esports-grid pointer-events-none absolute inset-0 opacity-60" />

          <div className="relative z-10 flex items-center justify-between">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-cyan-500/30 bg-cyan-500/10 px-3 py-1 font-mono text-xs font-semibold text-cyan-300">
              <Sparkles className="h-3.5 w-3.5" />
              {activeSlide.badge}
            </span>
            <div className="flex gap-1.5">
              {SHOWCASE_SLIDES.map((s, idx) => (
                <button
                  key={s.badge}
                  type="button"
                  onClick={() => setSlideIdx(idx)}
                  aria-label={`Slide ${idx + 1}`}
                  className={`h-1.5 rounded-full transition-all ${
                    idx === slideIdx ? 'w-7 bg-cyan-400' : 'w-2 bg-slate-600'
                  }`}
                />
              ))}
            </div>
          </div>

          <div className="relative z-10 my-auto max-w-xl space-y-5">
            <h2 className="font-display text-4xl font-bold leading-tight text-white">
              {activeSlide.title}
            </h2>
            <p className="text-base leading-relaxed text-slate-300">{activeSlide.desc}</p>

            <div className="grid grid-cols-2 gap-4 pt-2">
              {activeSlide.stats.map((st) => (
                <div
                  key={st.label}
                  className="glass-panel rounded-2xl p-4"
                >
                  <div className="text-xs text-slate-400">{st.label}</div>
                  <div className="mt-1 font-display text-2xl font-bold text-cyan-300">
                    {st.value}
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="relative z-10 flex items-center justify-between border-t border-slate-800/80 pt-5 text-xs text-slate-400">
            <span>Bảo mật đa lớp • Xác thực minh bạch</span>
            <span className="font-mono text-slate-300">AegisArena AI</span>
          </div>
        </div>
      </div>
    </div>
  );
}
