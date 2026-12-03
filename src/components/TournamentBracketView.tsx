import { useState } from 'react';
import { Flame, GitBranch, KeyRound, Radio, Swords, Trophy } from 'lucide-react';
import type { Match, Team, TournamentConfig } from '../types/tournament';

interface TournamentBracketViewProps {
  tournament: TournamentConfig;
  teams: Team[];
  matches: Match[];
}

const MATCH_STATUS_BADGE: Record<Match['status'], { label: string; cls: string }> = {
  scheduled: { label: 'Sắp diễn ra', cls: 'bg-slate-800 text-slate-300' },
  live: { label: 'LIVE', cls: 'bg-rose-500/20 text-rose-300 ring-1 ring-rose-500/40' },
  evidence_submitted: { label: 'Chờ AI xác minh', cls: 'bg-cyan-500/15 text-cyan-300' },
  ai_verified: { label: 'AI đã duyệt', cls: 'bg-emerald-500/15 text-emerald-300' },
  flagged_violation: { label: 'Cảnh báo vi phạm', cls: 'bg-amber-500/20 text-amber-300' },
  disqualified: { label: 'Đã xử Disqualify', cls: 'bg-rose-500/20 text-rose-300' },
  completed: { label: 'Hoàn tất', cls: 'bg-emerald-500/20 text-emerald-300' },
};

export function TournamentBracketView({
  tournament,
  teams,
  matches,
}: TournamentBracketViewProps) {
  const [overlayMode, setOverlayMode] = useState(false);

  const getTeamName = (id: string | null) =>
    teams.find((t) => t.id === id)?.name ?? 'Chờ xác định';
  const getTeamTag = (id: string | null) =>
    teams.find((t) => t.id === id)?.tag ?? 'TBD';

  // Delta Force: Vòng Vớt (6 teams: 3rd, 4th, 5th of Group A & B -> Top 2) + Chung kết (6 teams in 1 lobby)
  if (tournament.gameId === 'delta_force') {
    const sortGroup = (g: 'A' | 'B') =>
      teams
        .filter((t) => t.group === g)
        .sort((a, b) => b.points - a.points || (b.kills ?? 0) - (a.kills ?? 0));

    const groupA = sortGroup('A');
    const groupB = sortGroup('B');

    const directTop4 = [...groupA.slice(0, 2), ...groupB.slice(0, 2)];
    const playIn6 = [...groupA.slice(2, 5), ...groupB.slice(2, 5)].sort(
      (a, b) => b.points - a.points
    );
    const playInWinners2 = playIn6.slice(0, 2);
    const grandFinal6 = [...directTop4, ...playInWinners2];

    return (
      <div className="space-y-6 pt-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <GitBranch className="h-4.5 w-4.5 text-cyan-400" />
            <h3 className="font-display text-base font-bold text-white">
              Vòng Vớt &amp; Chung kết Tổng (6 Team đấu cùng 1 Lobby)
            </h3>
          </div>

          <button
            type="button"
            onClick={() => setOverlayMode((v) => !v)}
            className={`inline-flex items-center gap-2 rounded-xl border px-3.5 py-2 text-xs font-semibold transition ${
              overlayMode
                ? 'border-violet-500 bg-violet-500/20 text-violet-200'
                : 'border-white/10 bg-slate-900 text-slate-300 hover:border-cyan-500/40'
            }`}
          >
            <Radio className="h-4 w-4" />
            {overlayMode ? 'Đang bật: Broadcast Overlay API' : 'Xem thử Broadcast Overlay API'}
          </button>
        </div>

        {overlayMode && (
          <div className="rounded-2xl border border-violet-500/40 bg-gradient-to-r from-violet-950/70 via-slate-900 to-cyan-950/70 p-4 text-xs">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2 font-mono font-semibold text-violet-300">
                <span className="h-2 w-2 animate-ping rounded-full bg-rose-400" />
                LIVESTREAM OVERLAY • {tournament.name}
              </div>
              <div className="font-mono text-slate-300">
                API:{' '}
                <code className="rounded bg-slate-950 px-2 py-0.5 text-cyan-300">
                  /api/v1/overlay/{tournament.id}
                </code>
              </div>
            </div>
          </div>
        )}

        <div className="grid gap-6 lg:grid-cols-2">
          {/* Play-in Stage: 6 teams -> Top 2 */}
          <div className="rounded-2xl border border-amber-500/25 bg-slate-950/80 p-5">
            <div className="mb-4 flex flex-wrap items-center justify-between gap-2 border-b border-white/8 pb-3">
              <div>
                <span className="inline-flex items-center gap-1.5 font-mono text-xs font-bold text-amber-300">
                  <Swords className="h-4 w-4" />
                  VÒNG VỚT (PLAY-IN • 6 TEAM)
                </span>
                <p className="mt-0.5 text-[11px] text-slate-400">
                  3 đội hạng 3, 4, 5 Bảng A &amp; 3 đội hạng 3, 4, 5 Bảng B đấu chọn 2 suất cuối
                </p>
              </div>
              <span className="inline-flex items-center gap-1 rounded-lg bg-slate-900 px-2.5 py-1 font-mono text-[11px] text-slate-300">
                <KeyRound className="h-3 w-3 text-amber-400" />
                DF-PLAYIN-01
              </span>
            </div>

            <div className="space-y-2 text-xs">
              {playIn6.map((t, idx) => {
                const advance = idx < 2;
                return (
                  <div
                    key={t.id}
                    className={`flex items-center justify-between rounded-xl px-3.5 py-2.5 ${
                      advance
                        ? 'border border-emerald-500/30 bg-emerald-500/10 text-white'
                        : 'bg-slate-900/70 text-slate-300'
                    }`}
                  >
                    <div className="flex items-center gap-2.5">
                      <span className="font-mono text-slate-400">#{idx + 1}</span>
                      <span className="rounded bg-slate-950 px-1.5 py-0.5 font-mono text-[10px] text-cyan-300">
                        Bảng {t.group}
                      </span>
                      <span className="font-semibold">
                        [{t.tag}] {t.name}
                      </span>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="font-mono font-bold text-amber-300">{t.points}đ</span>
                      {advance && (
                        <span className="rounded-full bg-emerald-500/20 px-2 py-0.5 text-[10px] font-semibold text-emerald-300">
                          Vào CK
                        </span>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Grand Finals: 6 teams in 1 lobby */}
          <div className="rounded-2xl border border-cyan-500/30 bg-slate-950/85 p-5 shadow-lg shadow-cyan-500/5">
            <div className="mb-4 flex flex-wrap items-center justify-between gap-2 border-b border-white/8 pb-3">
              <div>
                <span className="inline-flex items-center gap-1.5 font-mono text-xs font-bold text-cyan-300">
                  <Trophy className="h-4 w-4 text-amber-400" />
                  CHUNG KẾT TỔNG (6 TEAM ĐẤU CHUNG LOBBY)
                </span>
                <p className="mt-0.5 text-[11px] text-slate-400">
                  4 team Top 2 Bảng A &amp; B + 2 team thắng Vòng Vớt • 9 Rounds (Match Point 40đ)
                </p>
              </div>
              <span className="inline-flex items-center gap-1 rounded-lg bg-slate-900 px-2.5 py-1 font-mono text-[11px] text-amber-300">
                <Flame className="h-3 w-3" />
                DF-FINALS-6T
              </span>
            </div>

            <div className="space-y-2 text-xs">
              {grandFinal6.map((t, idx) => {
                const fromPlayIn = idx >= 4;
                return (
                  <div
                    key={t.id}
                    className="flex items-center justify-between rounded-xl border border-white/8 bg-slate-900/80 px-3.5 py-2.5 text-slate-100"
                  >
                    <div className="flex items-center gap-2.5">
                      <span className="font-mono text-slate-400">Slot {idx + 1}</span>
                      <span className="font-semibold text-white">
                        [{t.tag}] {t.name}
                      </span>
                    </div>
                    <span
                      className={`rounded-full px-2.5 py-0.5 text-[10px] font-semibold ${
                        fromPlayIn
                          ? 'bg-amber-500/15 text-amber-300'
                          : 'bg-emerald-500/15 text-emerald-300'
                      }`}
                    >
                      {fromPlayIn ? 'Thắng Vòng Vớt' : `Top 2 Bảng ${t.group}`}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    );
  }

  // Standard 1v1 Knockout Bracket (VALORANT & LoL)
  const sfMatches = matches.filter((m) => m.id !== matches[matches.length - 1]?.id);
  const fin = matches[matches.length - 1];

  return (
    <div className="space-y-5 pt-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <GitBranch className="h-4.5 w-4.5 text-cyan-400" />
          <h3 className="font-display text-base font-bold text-white">
            Sơ đồ Vòng loại &amp; Nhánh đấu ({tournament.format})
          </h3>
        </div>

        <button
          type="button"
          onClick={() => setOverlayMode((v) => !v)}
          className={`inline-flex items-center gap-2 rounded-xl border px-3.5 py-2 text-xs font-semibold transition ${
            overlayMode
              ? 'border-violet-500 bg-violet-500/20 text-violet-200'
              : 'border-white/10 bg-slate-900 text-slate-300 hover:border-cyan-500/40'
          }`}
        >
          <Radio className="h-4 w-4" />
          {overlayMode ? 'Đang bật: Broadcast Overlay API' : 'Xem thử Broadcast Overlay API'}
        </button>
      </div>

      {overlayMode && (
        <div className="rounded-2xl border border-violet-500/40 bg-gradient-to-r from-violet-950/70 via-slate-900 to-cyan-950/70 p-4 text-xs">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2 font-mono font-semibold text-violet-300">
              <span className="h-2 w-2 animate-ping rounded-full bg-rose-400" />
              LIVESTREAM OVERLAY • {tournament.name}
            </div>
            <div className="font-mono text-slate-300">
              API:{' '}
              <code className="rounded bg-slate-950 px-2 py-0.5 text-cyan-300">
                /api/v1/overlay/{tournament.id}
              </code>
            </div>
          </div>
        </div>
      )}

      <div className="grid gap-5 rounded-2xl border border-white/8 bg-slate-950/75 p-5 md:grid-cols-2 md:items-center">
        <div className="space-y-4">
          {sfMatches.map((m) => {
            const badge = MATCH_STATUS_BADGE[m.status];
            return (
              <div
                key={m.id}
                className="rounded-xl border border-white/8 bg-slate-900/75 p-3.5 text-xs"
              >
                <div className="mb-2 flex items-center justify-between">
                  <span className="font-mono font-semibold text-slate-400">{m.round}</span>
                  <span className={`rounded-full px-2 py-0.5 text-[10px] font-semibold ${badge.cls}`}>
                    {badge.label}
                  </span>
                </div>
                <div className="space-y-1.5">
                  <div
                    className={`flex items-center justify-between rounded-lg px-2.5 py-1.5 ${
                      m.winnerId === m.teamAId && m.teamAId
                        ? 'bg-emerald-500/15 text-emerald-200'
                        : m.disqualifiedTeamId === m.teamAId && m.teamAId
                          ? 'bg-rose-500/15 text-rose-300 line-through'
                          : 'bg-slate-950/80 text-slate-200'
                    }`}
                  >
                    <span className="font-medium">
                      [{getTeamTag(m.teamAId)}] {getTeamName(m.teamAId)}
                    </span>
                    <span className="font-mono font-bold">{m.scoreA}</span>
                  </div>
                  <div
                    className={`flex items-center justify-between rounded-lg px-2.5 py-1.5 ${
                      m.winnerId === m.teamBId && m.teamBId
                        ? 'bg-emerald-500/15 text-emerald-200'
                        : m.disqualifiedTeamId === m.teamBId && m.teamBId
                          ? 'bg-rose-500/15 text-rose-300 line-through'
                          : 'bg-slate-950/80 text-slate-200'
                    }`}
                  >
                    <span className="font-medium">
                      [{getTeamTag(m.teamBId)}] {getTeamName(m.teamBId)}
                    </span>
                    <span className="font-mono font-bold">{m.scoreB}</span>
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {fin && (
          <div className="rounded-xl border border-amber-500/30 bg-slate-900/90 p-5 text-xs shadow-lg shadow-amber-500/5">
            <div className="mb-3 flex items-center justify-between">
              <span className="inline-flex items-center gap-1.5 font-mono font-bold text-amber-300">
                <Trophy className="h-4 w-4" /> CHUNG KẾT
              </span>
              <span
                className={`rounded-full px-2 py-0.5 text-[10px] font-semibold ${
                  MATCH_STATUS_BADGE[fin.status].cls
                }`}
              >
                {MATCH_STATUS_BADGE[fin.status].label}
              </span>
            </div>
            <div className="space-y-2">
              <div
                className={`flex items-center justify-between rounded-lg px-3 py-2.5 ${
                  fin.winnerId === fin.teamAId && fin.teamAId
                    ? 'bg-amber-500/20 text-amber-200 ring-1 ring-amber-500/40'
                    : 'bg-slate-950/80 text-slate-200'
                }`}
              >
                <span className="font-semibold">
                  [{getTeamTag(fin.teamAId)}] {getTeamName(fin.teamAId)}
                </span>
                <span className="font-mono font-bold">{fin.scoreA}</span>
              </div>
              <div
                className={`flex items-center justify-between rounded-lg px-3 py-2.5 ${
                  fin.winnerId === fin.teamBId && fin.teamBId
                    ? 'bg-amber-500/20 text-amber-200 ring-1 ring-amber-500/40'
                    : 'bg-slate-950/80 text-slate-200'
                }`}
              >
                <span className="font-semibold">
                  [{getTeamTag(fin.teamBId)}] {getTeamName(fin.teamBId)}
                </span>
                <span className="font-mono font-bold">{fin.scoreB}</span>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
