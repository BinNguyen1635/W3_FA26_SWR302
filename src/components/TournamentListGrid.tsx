import { useState } from 'react';
import {
  BookOpen,
  Calendar,
  ChevronRight,
  Gamepad2,
  ShieldCheck,
  Trophy,
  UserPlus,
  Users,
} from 'lucide-react';
import type { GameDiscipline, TournamentConfig } from '../types/tournament';
import { GAME_CATALOG, formatVND } from '../data/mockData';

interface TournamentListGridProps {
  tournaments: TournamentConfig[];
  selectedTournamentId?: string | null;
  activeGame?: GameDiscipline;
  onChangeGame?: (game: GameDiscipline) => void;
  onSelectTournament: (id: string) => void;
  onRegisterClick: (id: string) => void;
}

const STATUS_LABEL: Record<
  TournamentConfig['status'],
  { text: string; cls: string }
> = {
  draft: { text: 'Bản nháp', cls: 'bg-slate-800/90 text-slate-300' },
  registration_open: {
    text: 'Đang mở đăng ký',
    cls: 'bg-emerald-500/15 text-emerald-300 border border-emerald-500/25',
  },
  bracket_generated: {
    text: 'Đã chia nhánh',
    cls: 'bg-sky-500/15 text-sky-300 border border-sky-500/25',
  },
  in_progress: {
    text: 'Đang diễn ra',
    cls: 'bg-rose-500/15 text-rose-300 border border-rose-500/25',
  },
  completed: {
    text: 'Đã kết thúc',
    cls: 'bg-slate-800/90 text-slate-400',
  },
};

const GAME_ORDER: GameDiscipline[] = ['valorant', 'lol', 'delta_force'];

export function TournamentListGrid({
  tournaments,
  selectedTournamentId,
  activeGame: controlledGame,
  onChangeGame,
  onSelectTournament,
  onRegisterClick,
}: TournamentListGridProps) {
  const [internalGame, setInternalGame] = useState<GameDiscipline>('valorant');
  const activeGame = controlledGame ?? internalGame;
  const setActiveGame = (g: GameDiscipline) => {
    setInternalGame(g);
    onChangeGame?.(g);
  };

  const gameInfo = GAME_CATALOG[activeGame];
  const gameTournaments = tournaments.filter((t) => t.gameId === activeGame);

  return (
    <section className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
      {/* 3 Game Discipline Segmented Tabs */}
      <div className="mb-6 grid gap-3 sm:grid-cols-3">
        {GAME_ORDER.map((gId) => {
          const info = GAME_CATALOG[gId];
          const count = tournaments.filter((t) => t.gameId === gId).length;
          const isActive = activeGame === gId;
          return (
            <button
              key={gId}
              type="button"
              onClick={() => setActiveGame(gId)}
              className={`flex flex-col items-start rounded-2xl border p-4 text-left transition ${
                isActive
                  ? 'border-cyan-400/50 bg-slate-900/95 shadow-lg shadow-cyan-500/10'
                  : 'border-white/8 bg-slate-900/45 hover:border-white/15 hover:bg-slate-900/75'
              }`}
            >
              <div className="flex w-full items-center justify-between">
                <span className="inline-flex items-center gap-2 font-display text-base font-bold text-white">
                  <Gamepad2 className={`h-4 w-4 ${isActive ? 'text-cyan-400' : 'text-slate-400'}`} />
                  {info.name}
                </span>
                <span
                  className={`rounded-full px-2.5 py-0.5 font-mono text-[11px] font-medium ${
                    isActive
                      ? 'bg-cyan-500/20 text-cyan-300'
                      : 'bg-slate-950/80 text-slate-400'
                  }`}
                >
                  {count} giải
                </span>
              </div>
              <p className="mt-1.5 text-xs text-slate-400">{info.subtitle}</p>
            </button>
          );
        })}
      </div>

      {/* Compact Official Rules Strip */}
      <div className="glass-panel mb-6 rounded-2xl p-4 sm:p-5">
        <div className="flex flex-wrap items-center justify-between gap-2 pb-3">
          <div className="flex items-center gap-2 font-display text-sm font-bold text-white">
            <BookOpen className="h-4 w-4 text-cyan-400" />
            <span>Quy chuẩn {gameInfo.name}</span>
          </div>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-slate-950/80 px-3 py-1 text-[11px] text-slate-300">
            <ShieldCheck className="h-3.5 w-3.5 text-emerald-400" />
            {gameInfo.defaultSquadRule}
          </span>
        </div>
        <ul className="grid gap-x-6 gap-y-1.5 border-t border-white/6 pt-3 text-xs text-slate-300 md:grid-cols-2">
          {gameInfo.officialRules.map((rule) => (
            <li key={rule} className="flex items-start gap-2">
              <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-cyan-400/80" />
              <span className="leading-relaxed text-slate-300">{rule}</span>
            </li>
          ))}
        </ul>
      </div>

      {/* Tournaments List for Selected Game */}
      <div className="grid gap-5 md:grid-cols-2">
        {gameTournaments.map((t) => {
          const badge = STATUS_LABEL[t.status];
          const isSelected = t.id === selectedTournamentId;
          const count = t.registeredCount ?? 0;

          return (
            <div
              key={t.id}
              onClick={() => onSelectTournament(t.id)}
              role="button"
              tabIndex={0}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') onSelectTournament(t.id);
              }}
              className={`glass-panel group flex cursor-pointer flex-col justify-between rounded-2xl p-5 transition duration-200 hover:-translate-y-0.5 hover:border-cyan-400/40 ${
                isSelected ? 'border-cyan-400/60 ring-1 ring-cyan-400/30' : ''
              }`}
            >
              <div>
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-medium text-cyan-300">
                    {t.format}
                  </span>
                  <span className={`rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${badge.cls}`}>
                    {badge.text}
                  </span>
                </div>

                <h3 className="mt-2 font-display text-lg font-bold text-white transition group-hover:text-cyan-300">
                  {t.name}
                </h3>
                {t.description && (
                  <p className="mt-1.5 line-clamp-2 text-xs leading-relaxed text-slate-400">
                    {t.description}
                  </p>
                )}

                <div className="mt-4 grid grid-cols-3 gap-2 rounded-xl bg-slate-950/75 p-3 text-xs">
                  <div>
                    <div className="text-[11px] text-slate-500">Quỹ thưởng</div>
                    <div className="mt-0.5 font-display font-bold text-amber-300">
                      {formatVND(t.prizePool)}
                    </div>
                  </div>
                  <div>
                    <div className="text-[11px] text-slate-500">Lệ phí</div>
                    <div className="mt-0.5 font-semibold text-slate-100">
                      {t.entryFee === 0 ? 'Miễn phí' : formatVND(t.entryFee)}
                    </div>
                  </div>
                  <div>
                    <div className="text-[11px] text-slate-500">Đội tham gia</div>
                    <div className="mt-0.5 inline-flex items-center gap-1 font-semibold text-cyan-300">
                      <Users className="h-3 w-3" />
                      {count}/{t.maxTeams}
                    </div>
                  </div>
                </div>

                <div className="mt-3 flex items-center justify-between text-[11px] text-slate-400">
                  <span className="inline-flex items-center gap-1">
                    <Trophy className="h-3.5 w-3.5 text-slate-500" />
                    {t.squadRule ?? gameInfo.defaultSquadRule}
                  </span>
                  <span className="inline-flex items-center gap-1">
                    <Calendar className="h-3.5 w-3.5 text-slate-500" />
                    {t.createdAt}
                  </span>
                </div>
              </div>

              <div className="mt-4 flex items-center gap-2.5 border-t border-white/6 pt-4">
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    onSelectTournament(t.id);
                  }}
                  className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-xl bg-slate-800/80 py-2.5 text-xs font-semibold text-slate-200 transition hover:bg-slate-800 hover:text-white"
                >
                  <span>Xem giải đấu</span>
                  <ChevronRight className="h-3.5 w-3.5" />
                </button>
                {t.status === 'registration_open' && (
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      onRegisterClick(t.id);
                    }}
                    className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-xl bg-cyan-500 py-2.5 text-xs font-semibold text-slate-950 transition hover:bg-cyan-400"
                  >
                    <UserPlus className="h-3.5 w-3.5" />
                    Đăng ký ngay
                  </button>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}
