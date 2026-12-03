import { Award, Flame, ShieldCheck, Swords } from 'lucide-react';
import type { Team, TournamentConfig } from '../types/tournament';

interface TournamentStandingsViewProps {
  tournament: TournamentConfig;
  teams: Team[];
}

export function TournamentStandingsView({
  tournament,
  teams,
}: TournamentStandingsViewProps) {
  const isDeltaForce = tournament.gameId === 'delta_force';
  const isValorantTop4 =
    tournament.gameId === 'valorant' &&
    (tournament.format === 'Cycle (Top 4)' || tournament.format === 'Swiss Round');

  const sortTeams = (list: Team[]) =>
    [...list].sort((a, b) => {
      if (a.status === 'disqualified' && b.status !== 'disqualified') return 1;
      if (b.status === 'disqualified' && a.status !== 'disqualified') return -1;
      if (b.points !== a.points) return b.points - a.points;
      if ((b.kills ?? 0) !== (a.kills ?? 0)) return (b.kills ?? 0) - (a.kills ?? 0);
      return b.wins - a.wins;
    });

  const renderTable = (title: string, list: Team[]) => {
    const sorted = sortTeams(list);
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
                <th className="pb-2.5">#</th>
                <th className="pb-2.5">Đội thi đấu</th>
                {isDeltaForce ? (
                  <>
                    <th className="pb-2.5 text-center">Hạ gục</th>
                    <th className="pb-2.5 text-center">MandelBrick</th>
                  </>
                ) : (
                  <>
                    <th className="pb-2.5 text-center">W - L</th>
                    <th className="pb-2.5 text-center">Hiệu số</th>
                  </>
                )}
                <th className="pb-2.5 text-right">Điểm</th>
                <th className="pb-2.5 text-right">Kết quả</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/6">
              {sorted.map((t, idx) => {
                const top4 = isValorantTop4 && idx < 4 && t.status !== 'disqualified';
                const matchPoint = isDeltaForce && t.points >= 40;
                const dfDirect = isDeltaForce && idx < 2;
                const dfPlayIn = isDeltaForce && idx >= 2 && idx <= 4;

                return (
                  <tr key={t.id} className="text-slate-200">
                    <td className="py-3 font-mono text-slate-400">{idx + 1}</td>
                    <td className="py-3">
                      <div className="flex items-center gap-2 font-semibold text-white">
                        <span>
                          [{t.tag}] {t.name}
                        </span>
                        {top4 && (
                          <span className="rounded bg-emerald-500/15 px-1.5 py-0.5 text-[10px] font-semibold text-emerald-300">
                            Top 4
                          </span>
                        )}
                        {matchPoint && (
                          <span className="inline-flex items-center gap-0.5 rounded bg-amber-500/15 px-1.5 py-0.5 text-[10px] font-semibold text-amber-300">
                            <Flame className="h-3 w-3" /> Match Point
                          </span>
                        )}
                      </div>
                      <div className="text-[11px] text-slate-400">{t.captainName}</div>
                    </td>
                    {isDeltaForce ? (
                      <>
                        <td className="py-3 text-center font-mono text-slate-300">
                          {t.kills ?? 0}
                        </td>
                        <td className="py-3 text-center font-mono text-cyan-300">
                          {t.mandelBricks ?? 0}
                        </td>
                      </>
                    ) : (
                      <>
                        <td className="py-3 text-center font-mono">
                          {t.wins} - {t.losses}
                        </td>
                        <td className="py-3 text-center font-mono text-slate-300">
                          {t.roundDiff ?? '0'}
                        </td>
                      </>
                    )}
                    <td className="py-3 text-right font-mono text-sm font-bold text-cyan-300">
                      {t.points}
                    </td>
                    <td className="py-3 text-right">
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
                          {dfDirect
                            ? 'Vào thẳng'
                            : dfPlayIn
                              ? 'Vòng vớt (3-5)'
                              : 'Bị loại'}
                        </span>
                      ) : (
                        <span
                          className={`rounded-full px-2 py-0.5 text-[10px] font-semibold ${
                            t.status === 'disqualified'
                              ? 'bg-rose-500/15 text-rose-300'
                              : t.status === 'approved'
                                ? 'bg-emerald-500/15 text-emerald-300'
                                : 'bg-amber-500/15 text-amber-300'
                          }`}
                        >
                          {t.status === 'disqualified'
                            ? 'DQ'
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
        <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-cyan-500/20 bg-cyan-500/10 px-4 py-3 text-xs text-cyan-200">
          <span className="inline-flex items-center gap-2 font-medium">
            <Award className="h-4 w-4 text-cyan-400" />
            Delta Force 12 Team • Bảng A &amp; B (9 Rounds): Top 2 mỗi bảng vào thẳng (4 team) + Hạng 3, 4, 5 đấu Vòng vớt chọn 2 team cuối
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
              4 Team Vào thẳng (Top 2 Bảng A &amp; B)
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
              Vòng Vớt (6 Team Hạng 3, 4, 5 → Chọn 2 Team cuối)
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

  return (
    <div className="space-y-4 pt-4">
      {isValorantTop4 && (
        <div className="rounded-xl border border-emerald-500/25 bg-emerald-500/10 px-4 py-3 text-xs text-emerald-200">
          Thể thức <strong>{tournament.format}</strong>: 4 đội có tổng điểm cao nhất sau vòng bảng sẽ giành vé vào Vòng loại trực tiếp.
        </div>
      )}
      {renderTable(`Bảng điểm Xếp hạng — ${tournament.name}`, teams)}
    </div>
  );
}
