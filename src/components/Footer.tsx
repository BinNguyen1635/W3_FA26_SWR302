import { Trophy } from 'lucide-react';

export function Footer() {
  return (
    <footer className="border-t border-slate-800/80 bg-[#05070c] py-8">
      <div className="mx-auto flex max-w-7xl flex-col items-start justify-between gap-4 px-4 text-xs text-slate-400 sm:flex-row sm:items-center sm:px-6">
        <div className="flex items-center gap-2.5">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-cyan-500/15 text-cyan-400">
            <Trophy className="h-4 w-4" />
          </div>
          <div>
            <div className="font-display text-sm font-bold text-white">AegisArena AI</div>
            <div>Nền tảng Tổ chức Giải đấu Esports Cộng đồng &amp; Trọng tài AI</div>
          </div>
        </div>

        <div className="text-left sm:text-right">
          <div className="text-slate-300">© 2026 AegisArena AI. All rights reserved.</div>
          <div className="mt-0.5 text-slate-500">
            Hỗ trợ giải đấu 24/7 • Xác minh minh bạch &amp; An toàn
          </div>
        </div>
      </div>
    </footer>
  );
}
