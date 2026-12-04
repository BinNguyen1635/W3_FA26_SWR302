import { useState } from 'react';
import { Flame, GitBranch, KeyRound, Radio, Swords, Trophy } from 'lucide-react';
import type { Match, Team, TournamentConfig } from '../types/tournament';
import { TeamLogo } from './TeamLogo';

interface TournamentBracketViewProps {
  tournament: TournamentConfig;
  teams: Team[];
  matches: Match[];
  onSelectMatch?: (matchId: string) => void;
}

export function TournamentBracketView({
  tournament,
  teams,
  matches,
  onSelectMatch,
}: TournamentBracketViewProps) {
  const [overlayMode, setOverlayMode] = useState(false);

  const getTeam = (id: string | null) => teams.find((t) => t.id === id) ?? null;

  const renderBracketMatchBox = (m: Match, highlightFinal = false) => {
    const teamA = getTeam(m.teamAId);
    const teamB = getTeam(m.teamBId);
    const aWon = Boolean(m.winnerId && m.winnerId === m.teamAId);
    const bWon = Boolean(m.winnerId && m.winnerId === m.teamBId);
    const isLive = m.status === 'live';
    const datePill = m.scheduledTime.includes('•')
      ? m.scheduledTime.split('•').pop()?.trim()
      : m.scheduledTime;

    const isRealMatch = !m.id.startsWith('EMPTY-') && Boolean(onSelectMatch);

    return (
      <div key={m.id} className="w-full">
        <div className="mb-1 flex items-center justify-between px-0.5 text-[10px] font-mono">
          <span className="rounded bg-slate-900/90 px-1.5 py-0.5 font-semibold uppercase text-slate-300">
            {datePill}
          </span>
          <span
            className={`rounded px-1.5 py-0.5 font-semibold ${
              isLive
                ? 'bg-rose-500/25 text-rose-300'
                : m.status === 'completed'
                  ? 'text-emerald-300'
                  : 'text-slate-400'
            }`}
          >
            {isLive ? '● LIVE' : m.round}
          </span>
        </div>
        <div
          role={isRealMatch ? 'button' : undefined}
          tabIndex={isRealMatch ? 0 : undefined}
          onClick={() => isRealMatch && onSelectMatch?.(m.id)}
          onKeyDown={(e) => {
            if (isRealMatch && (e.key === 'Enter' || e.key === ' ')) {
              e.preventDefault();
              onSelectMatch?.(m.id);
            }
          }}
          className={`overflow-hidden rounded-lg border shadow-md transition ${
            isRealMatch ? 'cursor-pointer hover:border-cyan-400/80 hover:shadow-cyan-500/20' : ''
          } ${
            highlightFinal
              ? 'border-cyan-400/50 shadow-cyan-500/15'
              : isLive
                ? 'border-rose-500/60 shadow-rose-500/15'
                : 'border-blue-400/25 shadow-black/40'
          } bg-[#060e24]`}
        >
          {/* Team A Row */}
          <div
            className={`flex items-center justify-between border-b border-white/10 ${
              aWon
                ? 'bg-gradient-to-r from-blue-700/90 to-blue-600/80 text-white'
                : m.disqualifiedTeamId === m.teamAId && m.teamAId
                  ? 'bg-rose-950/60 text-rose-300 line-through'
                  : 'bg-[#08122b] text-slate-300'
            }`}
          >
            <div className="flex min-w-0 items-center gap-2.5 px-3 py-2">
              <TeamLogo team={teamA} size="xs" />
              <span className="truncate font-display text-xs font-bold tracking-wide">
                {teamA ? teamA.tag : 'TBD'}
              </span>
            </div>
            <div className="flex h-full w-9 shrink-0 items-center justify-center border-l border-white/15 py-2 font-mono text-sm font-extrabold">
              {m.scoreA}
            </div>
          </div>

          {/* Team B Row */}
          <div
            className={`flex items-center justify-between ${
              bWon
                ? 'bg-gradient-to-r from-blue-700/90 to-blue-600/80 text-white'
                : m.disqualifiedTeamId === m.teamBId && m.teamBId
                  ? 'bg-rose-950/60 text-rose-300 line-through'
                  : 'bg-[#060d20] text-slate-300'
            }`}
          >
            <div className="flex min-w-0 items-center gap-2.5 px-3 py-2">
              <TeamLogo team={teamB} size="xs" />
              <span className="truncate font-display text-xs font-bold tracking-wide">
                {teamB ? teamB.tag : 'TBD'}
              </span>
            </div>
            <div className="flex h-full w-9 shrink-0 items-center justify-center border-l border-white/15 py-2 font-mono text-sm font-extrabold">
              {m.scoreB}
            </div>
          </div>
        </div>
      </div>
    );
  };

  // Delta Force: Vòng Vớt (6 teams: 3rd, 4th, 5th of Group A & B -> Top 2) + Chung kết (6 teams in 1 lobby)
  if (tournament.gameId === 'delta_force') {
    const groupMatches = matches.filter((m) => m.id.includes('-GA') || m.id.includes('-GB'));
    const playInMatches = matches.filter((m) => m.id.includes('PLAYIN'));
    const finalMatches = matches.filter((m) => m.id.includes('-FIN'));
    const playInMatch =
      playInMatches.find((m) => m.status === 'live') ??
      [...playInMatches].reverse().find((m) => m.status === 'completed') ??
      playInMatches[0];
    const finalMatch =
      finalMatches.find((m) => m.status === 'live') ??
      [...finalMatches].reverse().find((m) => m.status === 'completed') ??
      finalMatches[0];

    const groupStageCompleted =
      tournament.status === 'completed' ||
      (groupMatches.length > 0 && groupMatches.every((m) => m.status === 'completed'));
    const playInCompleted =
      tournament.status === 'completed' ||
      (playInMatches.length > 0 && playInMatches.every((m) => m.status === 'completed'));

    const sortGroup = (g: 'A' | 'B') =>
      teams
        .filter((t) => t.group === g)
        .sort((a, b) => b.points - a.points || (b.kills ?? 0) - (a.kills ?? 0));

    const groupA = sortGroup('A');
    const groupB = sortGroup('B');

    const directTop4 = groupStageCompleted
      ? [...groupA.slice(0, 2), ...groupB.slice(0, 2)]
      : [];
    const playIn6 = groupStageCompleted
      ? [...groupA.slice(2, 5), ...groupB.slice(2, 5)].sort((a, b) => b.points - a.points)
      : [];
    const playInWinners2 = playInCompleted ? playIn6.slice(0, 2) : [];
    const grandFinalSlots: (Team | null)[] = [
      directTop4[0] ?? null,
      directTop4[1] ?? null,
      directTop4[2] ?? null,
      directTop4[3] ?? null,
      playInWinners2[0] ?? null,
      playInWinners2[1] ?? null,
    ];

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
            <div className="mb-4 flex items-start justify-between gap-3 border-b border-white/8 pb-3">
              <div>
                <span className="inline-flex items-center gap-1.5 font-mono text-xs font-bold text-amber-300">
                  <Swords className="h-4 w-4 shrink-0" />
                  VÒNG VỚT (6 TEAM)
                </span>
                <p className="mt-1 text-[11px] text-slate-400">
                  Hạng 3–5 Bảng A &amp; B → Top 2 vào CK
                </p>
              </div>
              {playInMatch && onSelectMatch ? (
                <button
                  type="button"
                  onClick={() => onSelectMatch(playInMatch.id)}
                  className="inline-flex shrink-0 items-center gap-1 whitespace-nowrap rounded-lg border border-amber-400/30 bg-amber-500/10 px-2.5 py-1 font-mono text-[11px] text-amber-300 transition hover:bg-amber-500/20"
                >
                  <KeyRound className="h-3 w-3" />
                  Chi tiết
                </button>
              ) : (
                <span className="inline-flex shrink-0 items-center gap-1 whitespace-nowrap rounded-lg border border-white/10 bg-slate-900 px-2.5 py-1 font-mono text-[11px] text-slate-300">
                  <KeyRound className="h-3 w-3 text-amber-400" />
                  {playInMatch?.lobbyId ?? 'DF-PLAYIN'}
                </span>
              )}
            </div>

            {playInMatches.length > 1 && onSelectMatch && (
              <div className="mb-3 flex flex-wrap gap-1.5">
                {playInMatches.map((rm, idx) => (
                  <button
                    key={rm.id}
                    type="button"
                    onClick={() => onSelectMatch(rm.id)}
                    className={`rounded-md px-2 py-1 font-mono text-[10px] font-bold transition ${
                      rm.status === 'live'
                        ? 'bg-rose-500 text-white'
                        : rm.status === 'completed'
                          ? 'bg-emerald-500/15 text-emerald-300 hover:bg-emerald-500/25'
                          : 'bg-slate-900 text-slate-400 hover:text-white'
                    }`}
                  >
                    R{idx + 1}
                    {rm.status === 'live' ? ' • LIVE' : ''}
                  </button>
                ))}
              </div>
            )}

            <div className="space-y-2 text-xs">
              {groupStageCompleted ? (
                playIn6.map((t, idx) => {
                  const advance = playInCompleted && idx < 2;
                  return (
                    <div
                      key={t.id}
                      className={`flex items-center justify-between gap-2 rounded-xl px-3 py-2.5 ${
                        advance
                          ? 'border border-emerald-500/30 bg-emerald-500/10 text-white'
                          : 'border border-white/6 bg-slate-900/70 text-slate-300'
                      }`}
                    >
                      <div className="flex min-w-0 items-center gap-2.5">
                        <span className="w-5 shrink-0 font-mono text-slate-400">#{idx + 1}</span>
                        <TeamLogo team={t} size="xs" />
                        <span className="shrink-0 rounded bg-slate-950 px-1.5 py-0.5 font-mono text-[10px] text-cyan-300">
                          Bảng {t.group}
                        </span>
                        <span className="truncate font-semibold">
                          [{t.tag}] {t.name}
                        </span>
                      </div>
                      <div className="flex shrink-0 items-center gap-2">
                        <span className="font-mono font-bold text-amber-300">{t.points}đ</span>
                        {advance && (
                          <span className="whitespace-nowrap rounded-full bg-emerald-500/20 px-2 py-0.5 text-[10px] font-semibold text-emerald-300">
                            Vào CK
                          </span>
                        )}
                      </div>
                    </div>
                  );
                })
              ) : (
                Array.from({ length: 6 }).map((_, idx) => (
                  <div
                    key={`playin-empty-${idx}`}
                    className="flex items-center justify-between rounded-xl border border-dashed border-white/10 bg-slate-900/40 px-3.5 py-2.5 text-slate-400"
                  >
                    <div className="flex items-center gap-2.5">
                      <span className="font-mono">Slot {idx + 1}</span>
                      <span>Chưa xác định (Chờ kết thúc Vòng bảng A &amp; B)</span>
                    </div>
                    <span className="font-mono text-[10px] text-slate-500">TBD</span>
                  </div>
                ))
              )}
            </div>
          </div>

          {/* Grand Finals: 6 teams in 1 lobby */}
          <div className="rounded-2xl border border-cyan-500/30 bg-slate-950/85 p-5 shadow-lg shadow-cyan-500/5">
            <div className="mb-4 flex items-start justify-between gap-3 border-b border-white/8 pb-3">
              <div>
                <span className="inline-flex items-center gap-1.5 font-mono text-xs font-bold text-cyan-300">
                  <Trophy className="h-4 w-4 shrink-0 text-amber-400" />
                  CHUNG KẾT TỔNG (6 TEAM)
                </span>
                <p className="mt-1 text-[11px] text-slate-400">
                  Match Point 40đ + MandelBrick (+15đ)
                </p>
              </div>
              {finalMatch && onSelectMatch ? (
                <button
                  type="button"
                  onClick={() => onSelectMatch(finalMatch.id)}
                  className="inline-flex shrink-0 items-center gap-1 whitespace-nowrap rounded-lg border border-cyan-400/30 bg-cyan-500/10 px-2.5 py-1 font-mono text-[11px] text-cyan-300 transition hover:bg-cyan-500/20"
                >
                  <Flame className="h-3 w-3" />
                  Chi tiết
                </button>
              ) : (
                <span className="inline-flex shrink-0 items-center gap-1 whitespace-nowrap rounded-lg border border-white/10 bg-slate-900 px-2.5 py-1 font-mono text-[11px] text-amber-300">
                  <Flame className="h-3 w-3" />
                  {finalMatch?.lobbyId ?? 'DF-FINALS'}
                </span>
              )}
            </div>

            {finalMatches.length > 1 && onSelectMatch && (
              <div className="mb-3 flex flex-wrap gap-1.5">
                {finalMatches.map((rm, idx) => (
                  <button
                    key={rm.id}
                    type="button"
                    onClick={() => onSelectMatch(rm.id)}
                    className={`rounded-md px-2 py-1 font-mono text-[10px] font-bold transition ${
                      rm.status === 'live'
                        ? 'bg-rose-500 text-white'
                        : rm.status === 'completed'
                          ? 'bg-cyan-500/15 text-cyan-300 hover:bg-cyan-500/25'
                          : 'bg-slate-900 text-slate-400 hover:text-white'
                    }`}
                  >
                    R{idx + 1}
                    {rm.status === 'live' ? ' • LIVE' : ''}
                  </button>
                ))}
              </div>
            )}

            <div className="space-y-2 text-xs">
              {(() => {
                const isFinalDone =
                  tournament.status === 'completed' || finalMatch?.status === 'completed';
                const displaySlots = isFinalDone
                  ? [...grandFinalSlots].sort((a, b) => {
                      if (!a && !b) return 0;
                      if (!a) return 1;
                      if (!b) return -1;
                      return b.points - a.points || (b.kills ?? 0) - (a.kills ?? 0);
                    })
                  : grandFinalSlots;

                return displaySlots.map((t, idx) => {
                  const fromPlayIn = playIn6.slice(0, 2).some((p) => p.id === t?.id);
                  if (!t) {
                    return (
                      <div
                        key={`fin-empty-${idx}`}
                        className="flex items-center justify-between rounded-xl border border-dashed border-white/10 bg-slate-900/40 px-3.5 py-2.5 text-slate-400"
                      >
                        <div className="flex items-center gap-2.5">
                          <span className="font-mono">Slot {idx + 1}</span>
                          <span>
                            {idx >= 4
                              ? 'Chưa xác định (Chờ kết quả Vòng vớt)'
                              : 'Chưa xác định (Chờ Top 2 Bảng A & B)'}
                          </span>
                        </div>
                        <span className="rounded-full bg-slate-800 px-2.5 py-0.5 text-[10px] font-semibold text-slate-400">
                          TBD
                        </span>
                      </div>
                    );
                  }
                  const isChamp = isFinalDone && idx === 0;
                  return (
                    <div
                      key={t.id}
                      className={`flex items-center justify-between gap-2 rounded-xl border px-3 py-2.5 ${
                        isChamp
                          ? 'border-amber-400/50 bg-gradient-to-r from-amber-500/20 via-slate-900 to-blue-500/15 text-white shadow-md shadow-amber-500/10'
                          : 'border-white/8 bg-slate-900/80 text-slate-100'
                      }`}
                    >
                      <div className="flex min-w-0 items-center gap-2.5">
                        <span
                          className={`w-10 shrink-0 font-mono text-[11px] font-bold ${
                            isChamp ? 'text-amber-300' : 'text-slate-400'
                          }`}
                        >
                          {isFinalDone ? `#${idx + 1}` : `Slot ${idx + 1}`}
                        </span>
                        <TeamLogo team={t} size="xs" />
                        <span className="truncate font-semibold text-white">
                          [{t.tag}] {t.name}
                        </span>
                      </div>
                      <div className="flex shrink-0 items-center gap-2">
                        {isFinalDone && (
                          <span className="font-mono text-xs font-bold text-cyan-300">
                            {t.points}đ
                          </span>
                        )}
                        <span
                          className={`whitespace-nowrap rounded-full px-2.5 py-0.5 text-[10px] font-semibold ${
                            isChamp
                              ? 'bg-amber-400/25 text-amber-200 ring-1 ring-amber-400/40'
                              : fromPlayIn
                                ? 'bg-amber-500/15 text-amber-300'
                                : 'bg-emerald-500/15 text-emerald-300'
                          }`}
                        >
                          {isChamp
                            ? '🏆 VÔ ĐỊCH'
                            : fromPlayIn
                              ? 'Vòng vớt'
                              : `Bảng ${t.group}`}
                        </span>
                      </div>
                    </div>
                  );
                });
              })()}
            </div>
          </div>
        </div>
      </div>
    );
  }

  // Standard 1v1 Knockout Bracket OR 4-team Round Robin + Tiebreaker Final
  const isRoundRobin4 = tournament.format === 'Vòng tròn (4 Teams)';
  const sortedStandings = [...teams].sort(
    (a, b) => b.points - a.points || b.wins - a.wins
  );
  const isTiedAtTop =
    sortedStandings.length >= 2 &&
    sortedStandings[0].points === sortedStandings[1].points &&
    sortedStandings[0].points > 0;
  const qfMatches = matches.filter((m) => m.round.toLowerCase().includes('tứ kết'));
  const sfOnlyMatches = matches.filter((m) => m.round.toLowerCase().includes('bán kết'));
  const rrMatches = matches.filter((m) => m.round.toLowerCase().includes('vòng tròn'));
  const groupMatches = matches.filter((m) => m.round.toLowerCase().includes('vòng bảng'));
  const groupStagePending =
    tournament.status === 'registration_open' ||
    (groupMatches.length > 0 && groupMatches.some((m) => m.status !== 'completed'));

  const makeEmptyMatch = (id: string, round: string): Match => ({
    id,
    round,
    teamAId: null,
    teamBId: null,
    scoreA: 0,
    scoreB: 0,
    lobbyId: 'TBD',
    lobbyPass: 'TBD',
    scheduledTime: 'Chờ Vòng bảng',
    status: 'scheduled',
    winnerId: null,
  });

  const isTop8Playoff = tournament.maxTeams >= 12 && !isRoundRobin4;
  const displayQfMatches =
    qfMatches.length > 0
      ? qfMatches
      : groupStagePending && isTop8Playoff
        ? [
            makeEmptyMatch('EMPTY-QF1', 'Tứ kết 1'),
            makeEmptyMatch('EMPTY-QF2', 'Tứ kết 2'),
            makeEmptyMatch('EMPTY-QF3', 'Tứ kết 3'),
            makeEmptyMatch('EMPTY-QF4', 'Tứ kết 4'),
          ]
        : [];

  const sfMatches =
    sfOnlyMatches.length > 0
      ? sfOnlyMatches
      : rrMatches.length > 0
        ? rrMatches
        : [makeEmptyMatch('EMPTY-SF1', 'Bán kết 1'), makeEmptyMatch('EMPTY-SF2', 'Bán kết 2')];

  const fin =
    matches.find(
      (m) =>
        m.round.toLowerCase().includes('chung kết') &&
        !m.round.toLowerCase().includes('nhánh')
    ) ??
    (groupStagePending ? makeEmptyMatch('EMPTY-FIN', 'Chung kết') : matches[matches.length - 1]);
  const championTeam = !groupStagePending && fin?.winnerId ? getTeam(fin.winnerId) : null;

  return (
    <div className="space-y-5 pt-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <GitBranch className="h-4.5 w-4.5 text-cyan-400" />
          <h3 className="font-display text-base font-bold text-white">
            {isRoundRobin4
              ? 'Lịch thi đấu Vòng tròn (Mỗi đội 3 trận) & Tie-break'
              : `Sơ đồ Vòng loại & Nhánh đấu (${tournament.format})`}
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

      {groupStagePending && (
        <div className="rounded-xl border border-amber-500/25 bg-amber-500/10 px-4 py-2.5 text-xs text-amber-200">
          Vòng bảng đang diễn ra: các đội chắc suất (Top 1 / đã hoàn tất lượt đấu) đã được xếp vào nhánh đấu, suất chờ trận quyết định vẫn để trống (TBD).
        </div>
      )}

      <div
        className={`grid gap-6 rounded-2xl border border-blue-500/25 bg-gradient-to-br from-[#04091a] via-[#071330] to-[#04091a] p-6 ${
          displayQfMatches.length > 0 ? 'lg:grid-cols-3' : 'md:grid-cols-2'
        } md:items-center`}
      >
        {displayQfMatches.length > 0 && (
          <div className="space-y-4">
            <div className="text-center font-display text-xs font-extrabold uppercase tracking-widest text-cyan-300">
              QUARTERFINALS • TỨ KẾT
            </div>
            <div className="space-y-3">{displayQfMatches.map((m) => renderBracketMatchBox(m))}</div>
          </div>
        )}

        <div className="space-y-4">
          <div className="text-center font-display text-xs font-extrabold uppercase tracking-widest text-cyan-300">
            {isRoundRobin4 ? 'VÒNG TRÒN (MỖI ĐỘI 3 TRẬN)' : 'SEMIFINALS • BÁN KẾT'}
          </div>
          <div className="space-y-3">{sfMatches.map((m) => renderBracketMatchBox(m))}</div>
        </div>

        {fin && isRoundRobin4 && !isTiedAtTop && sortedStandings[0] ? (
          <div className="rounded-xl border border-emerald-500/30 bg-slate-900/90 p-5 text-xs shadow-lg shadow-emerald-500/5">
            <div className="mb-2 flex items-center gap-1.5 font-mono font-bold text-emerald-300">
              <Trophy className="h-4 w-4" /> VÔ ĐỊCH VÒNG TRÒN (KHÔNG CẦN TIE-BREAK)
            </div>
            <p className="mb-3 text-[11px] text-slate-400">
              Đội có tổng điểm cao nhất sau vòng tròn 1 lượt giành chức vô địch trực tiếp.
            </p>
            <div className="flex items-center justify-between rounded-lg bg-emerald-500/15 px-3 py-2.5 text-emerald-200 ring-1 ring-emerald-500/30">
              <div className="flex items-center gap-2">
                <TeamLogo team={sortedStandings[0]} size="xs" />
                <span className="font-semibold">
                  [{sortedStandings[0].tag}] {sortedStandings[0].name}
                </span>
              </div>
              <span className="font-mono font-bold">{sortedStandings[0].points} điểm</span>
            </div>
          </div>
        ) : fin ? (
          <div className="flex flex-col items-center justify-center space-y-4">
            <div className="text-center font-display text-xs font-extrabold uppercase tracking-widest text-cyan-300">
              {isRoundRobin4 ? 'CHUNG KẾT TIE-BREAK' : 'FINALS • CHUNG KẾT'}
            </div>
            {renderBracketMatchBox(fin, true)}
            {championTeam && (
              <div className="flex w-full flex-col items-center gap-2 pt-2">
                <Trophy className="h-9 w-9 text-amber-300 drop-shadow" />
                <div className="flex items-center gap-2.5 rounded-lg bg-gradient-to-r from-blue-700 to-cyan-600 px-4 py-2 text-xs font-extrabold text-white shadow-lg">
                  <TeamLogo team={championTeam} size="xs" />
                  <span>{championTeam.tag} • {championTeam.name}</span>
                </div>
                <span className="font-display text-[11px] font-bold tracking-widest text-cyan-300">
                  CHAMPION
                </span>
              </div>
            )}
          </div>
        ) : null}
      </div>
    </div>
  );
}
