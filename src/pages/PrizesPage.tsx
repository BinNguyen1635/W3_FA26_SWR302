import { Award, FileCheck2, Trophy, Wallet } from 'lucide-react';
import type { ActorRole, Match, PayoutRecord, TournamentConfig } from '../types/tournament';
import { formatVND } from '../data/mockData';

interface PrizesPageProps {
  activeRole: ActorRole;
  tournament: TournamentConfig;
  matches: Match[];
  payouts: PayoutRecord[];
  onCompleteFinals: () => void;
  onConfirmPayouts: () => void;
}

export function PrizesPage({
  activeRole,
  tournament,
  matches,
  payouts,
  onCompleteFinals,
  onConfirmPayouts,
}: PrizesPageProps) {
  const finals = matches.find((m) => m.id === 'M-FIN');

  return (
    <div className="mx-auto max-w-7xl space-y-6 px-4 py-10 sm:px-6">
      <div className="border-b border-slate-800 pb-5">
        <div className="inline-flex items-center gap-2 text-xs font-semibold text-emerald-400">
          <Trophy className="h-4 w-4" />
          <span>Quỹ thưởng &amp; Giải ngân</span>
        </div>
        <h1 className="mt-1 font-display text-2xl font-bold text-white sm:text-3xl">
          Tổng kết Chung kết &amp; Trao thưởng Minh bạch
        </h1>
        <p className="mt-1 text-sm text-slate-400">
          {activeRole === 'organizer'
            ? 'Tổng hợp bảng xếp hạng chung cuộc sau trận Chung kết, kiểm tra cơ cấu giải thưởng và xác nhận giải ngân.'
            : 'Theo dõi kết quả chung cuộc, mức tiền thưởng theo thứ hạng và trạng thái giải ngân tới đội của bạn.'}
        </p>
      </div>

      <div className="glass-panel flex flex-wrap items-center justify-between gap-4 rounded-2xl p-6">
        <div>
          <div className="text-xs text-slate-400">Tổng Quỹ thưởng Giải đấu</div>
          <div className="mt-1 font-display text-3xl font-bold text-amber-300">
            {formatVND(tournament.prizePool)}
          </div>
          <div className="mt-1 text-xs text-slate-400">
            Trận Chung kết:{' '}
            <strong className="text-white">
              {finals?.status === 'completed'
                ? 'Đã kết thúc • Đã tổng hợp thứ hạng'
                : 'Đang chờ kết thúc trận Chung kết'}
            </strong>
          </div>
        </div>

        {activeRole === 'organizer' && (
          <div className="flex flex-wrap gap-3">
            <button
              type="button"
              onClick={onCompleteFinals}
              disabled={finals?.status === 'completed'}
              className="inline-flex items-center gap-2 rounded-xl bg-cyan-500 px-4 py-2.5 text-xs font-semibold text-slate-950 hover:bg-cyan-400 disabled:opacity-50"
            >
              <Award className="h-4 w-4" />
              {finals?.status === 'completed'
                ? 'Đã hoàn tất Chung kết'
                : 'Kết thúc Chung kết & Tính thưởng'}
            </button>
            <button
              type="button"
              onClick={onConfirmPayouts}
              disabled={payouts.length === 0 || payouts.every((p) => p.status === 'paid')}
              className="inline-flex items-center gap-2 rounded-xl bg-emerald-500 px-4 py-2.5 text-xs font-semibold text-slate-950 hover:bg-emerald-400 disabled:opacity-50"
            >
              <Wallet className="h-4 w-4" />
              Xác nhận &amp; Giải ngân Quỹ thưởng
            </button>
          </div>
        )}
      </div>

      {payouts.length === 0 ? (
        <div className="glass-panel rounded-2xl p-8 text-center text-sm text-slate-400">
          Bảng phân bổ tiền thưởng sẽ hiển thị tự động ngay sau khi trận Chung kết kết thúc.
        </div>
      ) : (
        <div className="grid gap-4 md:grid-cols-3">
          {payouts.map((p) => (
            <div key={p.rank} className="glass-panel rounded-2xl p-6">
              <div className="flex items-center justify-between">
                <span className="font-mono text-xs font-bold text-amber-300">{p.label}</span>
                <span
                  className={`rounded-full px-2.5 py-0.5 text-[10px] font-semibold ${
                    p.status === 'paid'
                      ? 'bg-emerald-500/15 text-emerald-300'
                      : 'bg-slate-800 text-slate-300'
                  }`}
                >
                  {p.status === 'paid' ? 'Đã giải ngân' : 'Chờ BTC duyệt'}
                </span>
              </div>
              <div className="mt-2 font-display text-xl font-bold text-white">{p.teamName}</div>
              <div className="mt-1 text-xs text-slate-400">
                Tỷ lệ phân bổ: {p.sharePercent}% quỹ thưởng
              </div>
              <div className="mt-4 font-display text-2xl font-bold text-emerald-400">
                {formatVND(p.amount)}
              </div>
              {p.txId && (
                <div className="mt-3 flex items-center gap-1.5 font-mono text-[11px] text-slate-400">
                  <FileCheck2 className="h-3.5 w-3.5 text-emerald-400" />
                  Mã giao dịch: {p.txId}
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
