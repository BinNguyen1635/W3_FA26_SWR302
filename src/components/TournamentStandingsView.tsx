import { Award, Flame, ShieldCheck, Swords } from 'lucide-react';
import type { Team, TournamentConfig } from '../types/tournament';
import { TeamLogo } from './TeamLogo';

interface TournamentStandingsViewProps {
  tournament: TournamentConfig;
  teams: Team[];
  onSelectTeam?: (team: Team) => void;
}

export function TournamentStandingsView({
  tournament,
  teams,
  onSelectTeam,
}: TournamentStandingsViewProps) {
  const isCompleted = tournament.status === 'completed';
  const isDeltaForce = tournament.gameId === 'delta_force';
  const isRoundRobin4 = tournament.format === 'Vòng tròn (4 Teams)';
  const is12PlusPlayoffs = !isDeltaForce && (tournament.maxTeams >= 12 || teams.length >= 12);
  const is8TeamDoubleElim =
    !isDeltaForce && !is12PlusPlayoffs && (tournament.maxTeams === 8 || teams.length === 8);
  const isSwiss = tournament.format === 'Swiss Round';
  const isValorantTop4 =
    tournament.gameId === 'valorant' &&
    (tournament.format === 'Cycle (Top 4)' || isSwiss);

  const sortTeams = (list: Team[]) =>
    [...list].sort((a, b) => {
      if (a.status === 'disqualified' && b.status !== 'disqualified') return 1;
      if (b.status === 'disqualified' && a.status !== 'disqualified') return -1;
      if (b.points !== a.points) return b.points - a.points;
      if ((b.kills ?? 0) !== (a.kills ?? 0)) return (b.kills ?? 0) - (a.kills ?? 0);
      return b.wins - a.wins;
    });

  const renderTable = (title: string, list: Team[], isGroupedTable = false) => {
    const sorted = sortTeams(list);
    // Per-group qualification cutoff:
    // - 4-team group (in 8-team or 16-team tournament): Top 2 advance
    // - 6-team group (in 12-team tournament): Top 4 advance
    const groupAdvanceLimit = list.length >= 6 ? 4 : 2;

    return (
      <div className="rounded-2xl border border-white/8 bg-slate-950/75 p-5">
        <div className="mb-4 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <ShieldCheck className="h-4.5 w-4.5 text-emerald-400" />
            <h3 className="font-display text-base font-bold text-white">{title}</h3>
          </div>
          <span className="font-mono text-[11px] text-slate-400">{tournament.format}</span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-white/8 text-slate-400">
                <th className="w-8 px-2 pb-2.5">#</th>
                <th className="px-2 pb-2.5">Đội thi đấu</th>
                {isDeltaForce ? (
                  <>
                    <th className="px-2 pb-2.5 text-center whitespace-nowrap">Hạ gục</th>
                    <th className="px-2 pb-2.5 text-center whitespace-nowrap">MandelBrick</th>
                  </>
                ) : (
                  <>
                    <th className="px-2 pb-2.5 text-center whitespace-nowrap">W - L</th>
                    <th className="px-2 pb-2.5 text-center whitespace-nowrap">Hiệu số</th>
                  </>
                )}
                <th className="px-2 pb-2.5 text-right whitespace-nowrap">Điểm</th>
                <th className="px-2 pb-2.5 text-right whitespace-nowrap">Trạng thái</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/6">
              {sorted.map((t, idx) => {
                const advances = isGroupedTable
                  ? idx < groupAdvanceLimit && t.status !== 'disqualified'
                  : (is12PlusPlayoffs ? idx < 8 : isValorantTop4 || is8TeamDoubleElim ? idx < 4 : false) &&
                    t.status !== 'disqualified';
                const eliminated =
                  !isDeltaForce &&
                  tournament.status !== 'registration_open' &&
                  !isRoundRobin4 &&
                  (isGroupedTable ? idx >= groupAdvanceLimit : is12PlusPlayoffs ? idx >= 8 : is8TeamDoubleElim ? idx >= 4 : false);
                const matchPoint = isDeltaForce && t.points >= 40;
                const dfDirect = isDeltaForce && idx < 2;
                const dfPlayIn = isDeltaForce && idx >= 2 && idx <= 4;

                return (
                  <tr
                    key={t.id}
                    onClick={() => onSelectTeam?.(t)}
                    className={`text-slate-200 ${
                      onSelectTeam ? 'cursor-pointer transition hover:bg-white/5' : ''
                    }`}
                  >
                    <td className="px-2 py-3 font-mono text-slate-400">{idx + 1}</td>
                    <td className="px-2 py-3">
                      <div className="flex items-center gap-2 font-semibold text-white">
                        <TeamLogo team={t} size="xs" />
                        <span>
                          [{t.tag}] {t.name}
                        </span>
                        {matchPoint && (
                          <span className="inline-flex items-center gap-0.5 whitespace-nowrap rounded bg-amber-500/15 px-1.5 py-0.5 text-[10px] font-semibold text-amber-300">
                            <Flame className="h-3 w-3" /> Match Point
                          </span>
                        )}
                      </div>
                      <div className="text-[11px] text-slate-400">{t.captainName}</div>
                    </td>
                    {isDeltaForce ? (
                      <>
                        <td className="px-2 py-3 text-center font-mono text-slate-300">
                          {t.kills ?? 0}
                        </td>
                        <td className="px-2 py-3 text-center font-mono text-cyan-300">
                          {t.mandelBricks ?? 0}
                        </td>
                      </>
                    ) : (
                      <>
                        <td className="px-2 py-3 text-center font-mono whitespace-nowrap">
                          {t.wins} - {t.losses}
                        </td>
                        <td className="px-2 py-3 text-center font-mono text-slate-300 whitespace-nowrap">
                          {t.roundDiff ?? '0'}
                        </td>
                      </>
                    )}
                    <td className="px-2 py-3 text-right font-mono text-sm font-bold text-cyan-300 whitespace-nowrap">
                      {t.points}
                    </td>
                    <td className="px-2 py-3 text-right">
                      {isDeltaForce ? (
                        <span
                          className={`rounded-full px-2 py-0.5 text-[10px] font-semibold ${
                            dfDirect
                              ? 'bg-emerald-500/15 text-emerald-300'
                              : dfPlayIn
                                ? 'bg-amber-500/15 text-amber-300'
                                : 'bg-rose-500/15 text-rose-300'
                          }`}
                        >
                          {isCompleted
                            ? dfDirect
                              ? 'Vào thẳng'
                              : dfPlayIn
                                ? 'Vòng vớt (3-5)'
                                : 'Bị loại'
                            : dfDirect
                              ? 'Tạm Top 2'
                              : dfPlayIn
                                ? 'Nhóm Vòng vớt'
                                : 'Nhóm cuối bảng'}
                        </span>
                      ) : (
                        <span
                          className={`whitespace-nowrap rounded-full px-2.5 py-0.5 text-[10px] font-semibold ${
                            t.status === 'disqualified'
                              ? 'bg-rose-500/15 text-rose-300'
                              : eliminated
                                ? 'bg-rose-500/15 text-rose-300'
                                : advances
                                  ? 'bg-emerald-500/15 text-emerald-300'
                                  : 'bg-slate-800 text-slate-300'
                          }`}
                        >
                          {t.status === 'disqualified'
                            ? 'DQ'
                            : isSwiss
                              ? t.wins >= 3
                                ? 'Vào Vòng loại (3W)'
                                : t.losses >= 3
                                  ? 'Bị loại (3L)'
                                  : `Đang đấu (${t.wins}W-${t.losses}L)`
                              : eliminated
                                ? isCompleted
                                  ? 'Bị loại'
                                  : 'Nhóm cuối'
                                : advances
                                  ? isCompleted
                                    ? 'Vào Vòng loại'
                                    : 'Đi tiếp'
                                  : t.status === 'approved'
                                    ? 'Hợp lệ'
                                    : 'Chờ duyệt'}
                        </span>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    );
  };

  if (isDeltaForce) {
    const groupA = sortTeams(teams.filter((t) => t.group === 'A'));
    const groupB = sortTeams(teams.filter((t) => t.group === 'B'));
    const directTeams = [...groupA.slice(0, 2), ...groupB.slice(0, 2)];
    const playInTeams = [...groupA.slice(2, 5), ...groupB.slice(2, 5)];

    return (
      <div className="space-y-5 pt-4">
        <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-cyan-500/20 bg-cyan-500/10 px-4 py-2.5 text-xs text-cyan-200">
          <span className="inline-flex items-center gap-2 font-medium">
            <Award className="h-4 w-4 text-cyan-400" />
            Delta Force 12 Team • 9 Rounds • Top 2 vào thẳng + Hạng 3–5 đấu Vòng vớt
          </span>
        </div>

        <div className="grid gap-6 lg:grid-cols-2">
          {renderTable('Bảng A (6 Team • 9 Rounds)', groupA)}
          {renderTable('Bảng B (6 Team • 9 Rounds)', groupB)}
        </div>

        {/* Last Chance Play-In Summary */}
        <div className="grid gap-4 md:grid-cols-2">
          <div className="rounded-2xl border border-emerald-500/25 bg-emerald-500/10 p-4 text-xs">
            <div className="mb-2 font-display text-sm font-bold text-emerald-300">
              {isCompleted
                ? '4 Team Vào thẳng (Top 2 Bảng A & B)'
                : 'Tạm dẫn Top 2 Bảng A & B (Đang thi đấu)'}
            </div>
            <div className="flex flex-wrap gap-2">
              {directTeams.map((t) => (
                <span
                  key={t.id}
                  className="rounded-lg bg-slate-950/80 px-2.5 py-1 font-medium text-white"
                >
                  [{t.tag}] {t.name} ({t.points}đ)
                </span>
              ))}
            </div>
          </div>

          <div className="rounded-2xl border border-amber-500/25 bg-amber-500/10 p-4 text-xs">
            <div className="mb-2 flex items-center gap-1.5 font-display text-sm font-bold text-amber-300">
              <Swords className="h-4 w-4" />
              {isCompleted
                ? 'Vòng Vớt (6 Team Hạng 3, 4, 5 → Chọn 2 Team cuối)'
                : 'Nhóm Vòng Vớt tạm tính (Hạng 3, 4, 5)'}
            </div>
            <div className="flex flex-wrap gap-2">
              {playInTeams.map((t) => (
                <span
                  key={t.id}
                  className="rounded-lg bg-slate-950/80 px-2.5 py-1 font-medium text-slate-200"
                >
                  [{t.tag}] {t.name} ({t.points}đ)
                </span>
              ))}
            </div>
          </div>
        </div>
      </div>
    );
  }

  const groupKeys = (['A', 'B', 'C', 'D'] as const).filter((g) =>
    teams.some((t) => t.group === g)
  );

  return (
    <div className="space-y-4 pt-4">
      {isSwiss && (
        <div className="rounded-xl border border-cyan-500/25 bg-cyan-500/10 px-4 py-2.5 text-xs text-cyan-200">
          <strong>Swiss Stage</strong> • Thắng 3 trận (3W) → Vào Vòng loại • Thua 3 trận (3L) → Bị loại
        </div>
      )}
      {tournament.maxTeams === 16 && groupKeys.length > 0 && (
        <div className="rounded-xl border border-cyan-500/25 bg-cyan-500/10 px-4 py-2.5 text-xs text-cyan-200">
          <strong>16 Team</strong> • 4 Bảng × 4 Team • Top 2 mỗi bảng vào Vòng loại
        </div>
      )}
      {is12PlusPlayoffs && tournament.maxTeams === 12 && (
        <div className="rounded-xl border border-cyan-500/25 bg-cyan-500/10 px-4 py-2.5 text-xs text-cyan-200">
          <strong>12 Team</strong> • 2 Bảng × 6 Team • Loại 4 → Top 8 vào Vòng loại
        </div>
      )}
      {is8TeamDoubleElim && (
        <div className="rounded-xl border border-emerald-500/25 bg-emerald-500/10 px-4 py-2.5 text-xs text-emerald-200">
          <strong>8 Team</strong> • 2 Bảng × 4 Team • Loại 4 → Top 4 vào Vòng loại trực tiếp
        </div>
      )}
      {isRoundRobin4 && (
        <div className="rounded-xl border border-amber-500/25 bg-amber-500/10 px-4 py-2.5 text-xs text-amber-200">
          <strong>4 Team</strong> • Vòng tròn 3 trận • Bằng điểm đầu bảng đấu Tie-break
        </div>
      )}
      {groupKeys.length > 0 ? (
        <div className="grid gap-6 lg:grid-cols-2">
          {groupKeys.map((g) => {
            const gTeams = teams.filter((t) => t.group === g);
            return renderTable(`Bảng ${g} (${gTeams.length} Team)`, gTeams, true);
          })}
        </div>
      ) : (
        renderTable(`Bảng điểm Xếp hạng — ${tournament.name}`, teams)
      )}
    </div>
  );
}
