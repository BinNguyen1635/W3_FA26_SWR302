import type { Match, Team } from '../types/tournament';
import { INITIAL_MATCHES, INITIAL_TEAMS } from './mockData';

function buildGroupStageMatches(
  teams: Team[],
  prefix: string,
  gameType: 'valorant' | 'lol',
  dateLabel: string,
  options?: { lastMatchLive?: boolean }
): Match[] {
  const groups = (['A', 'B', 'C', 'D'] as const).filter((g) =>
    teams.some((t) => t.group === g)
  );
  const result: Match[] = [];
  const maps =
    gameType === 'valorant'
      ? ['Ascent', 'Bind', 'Haven', 'Split', 'Lotus', 'Sunset']
      : ["Summoner's Rift"];

  groups.forEach((g) => {
    const gTeams = teams.filter((t) => t.group === g);
    if (gTeams.length < 2) return;

    // Circle method (Round-Robin by Vòng 1, Vòng 2, ...)
    const list: (Team | null)[] = [...gTeams];
    if (list.length % 2 === 1) list.push(null);
    const n = list.length;
    const totalRounds = n - 1;
    let matchNum = 0;

    for (let r = 0; r < totalRounds; r += 1) {
      const roundNumber = r + 1;
      const pairs: [Team, Team][] = [];
      for (let i = 0; i < n / 2; i += 1) {
        const t1 = list[i];
        const t2 = list[n - 1 - i];
        if (t1 && t2) {
          pairs.push(r % 2 === 1 && i === 0 ? [t2, t1] : [t1, t2]);
        }
      }

      pairs.forEach(([tA, tB], pairIdx) => {
        matchNum += 1;
        const isLastMatch = r === totalRounds - 1 && pairIdx === pairs.length - 1;
        const isLive = Boolean(options?.lastMatchLive && g === groups[0] && isLastMatch);
        const aWins = tA.points >= tB.points;
        const winner = isLive ? null : aWins ? tA : tB;
        const scoreA =
          gameType === 'valorant'
            ? isLive
              ? 8
              : aWins
                ? 13
                : 8 + ((matchNum + r) % 4)
            : isLive
              ? 14
              : aWins
                ? 18 + ((matchNum + r) % 6)
                : 8 + ((matchNum + r) % 5);
        const scoreB =
          gameType === 'valorant'
            ? isLive
              ? 7
              : aWins
                ? 7 + ((matchNum + pairIdx) % 5)
                : 13
            : isLive
              ? 9
              : aWins
                ? 9 + ((matchNum + pairIdx) % 5)
                : 19 + ((matchNum + pairIdx) % 6);

        result.push({
          id: `${prefix}-G${g}-R${roundNumber}-M${pairIdx + 1}`,
          round: `Vòng bảng ${g} • Vòng ${roundNumber}`,
          teamAId: tA.id,
          teamBId: tB.id,
          scoreA,
          scoreB,
          lobbyId: `${prefix}-G${g}V${roundNumber}-${pairIdx + 1}`,
          lobbyPass: `${prefix}${g}${roundNumber}${pairIdx + 1}`,
          scheduledTime: isLive
            ? `Đang đấu • ${dateLabel}`
            : `${10 + roundNumber * 2}:00 • ${dateLabel}`,
          status: isLive ? 'live' : 'completed',
          winnerId: winner?.id ?? null,
          liveStreamUrl: `https://youtube.com/live/${prefix.toLowerCase()}-group-${g.toLowerCase()}`,
          matchStats: {
            mapOrMode: `${maps[matchNum % maps.length]} • ${gameType === 'valorant' ? 'Competitive 5v5' : '5v5 Draft'}`,
            formatLabel: `BO1 Vòng bảng • Vòng ${roundNumber}/${totalRounds}`,
            duration: isLive ? '24:15 (Đang đấu)' : `${28 + (matchNum % 9)}:10`,
            mvpPlayer: (winner ?? tA).members[0]?.ign,
            highlightStat: isLive
              ? `${tA.tag} tạm dẫn`
              : `Thắng: ${(winner ?? tA).tag} (${scoreA}-${scoreB})`,
          },
          roundScores: [
            {
              roundLabel: gameType === 'valorant' ? `Map • Vòng ${roundNumber}` : `Ván 1 • Vòng ${roundNumber}`,
              scoreLabel: `${scoreA} - ${scoreB}${gameType === 'lol' ? ` (${27 + (matchNum % 8)}:${10 + ((matchNum * 7) % 45)})` : ''}`,
              winnerOrLeader: (winner ?? tA).name,
              detail: isLive
                ? 'Đang thi đấu trực tiếp'
                : `${(winner ?? tA).tag} thắng${gameType === 'lol' ? ` • Chênh ${3 + (matchNum % 5)}k Gold` : ''}`,
            },
          ],
        });
      });

      // Rotate teams (keep index 0 fixed)
      const fixed = list[0];
      const rotating = list.slice(1);
      const last = rotating.pop()!;
      list.splice(0, list.length, fixed, last, ...rotating);
    }
  });

  return result;
}

function buildDeltaForceStageRounds(opts: {
  prefix: string;
  stageLabel: string;
  teams: Team[];
  totalRounds: number;
  playedRounds: number;
  liveRound?: number;
  mapName: string;
  dateLabel: string;
  earlyWinNote?: string;
}): Match[] {
  const {
    prefix,
    stageLabel,
    teams,
    totalRounds,
    playedRounds,
    liveRound,
    mapName,
    dateLabel,
    earlyWinNote,
  } = opts;
  const participantIds = teams.map((t) => t.id);

  // Distribute each team's actual total points across playedRounds so cumulative sum matches real standings
  const perTeamRoundPts: Record<string, number[]> = {};
  teams.forEach((t, tIdx) => {
    const pts: number[] = [];
    if (playedRounds > 0) {
      const base = Math.floor(t.points / playedRounds);
      let rem = t.points % playedRounds;
      for (let r = 0; r < playedRounds; r += 1) {
        let val = base + (rem > 0 ? 1 : 0);
        if (rem > 0) rem -= 1;
        pts.push(val);
      }
      // Add slight realistic variation between rounds while preserving exact total sum
      for (let r = 0; r + 1 < playedRounds; r += 2) {
        const delta = (tIdx + r) % 2 === 0 ? 1 : -1;
        if (pts[r] + delta >= 1 && pts[r + 1] - delta >= 1) {
          pts[r] += delta;
          pts[r + 1] -= delta;
        }
      }
    }
    perTeamRoundPts[t.id] = pts;
  });

  // Pre-build cumulative standings and individual round summaries for rounds 1..playedRounds
  const cumulativeByRound: {
    standings: { teamId: string; roundPoints: number; totalPoints: number }[];
    roundLeader: Team;
    roundSummary: { roundLabel: string; scoreLabel: string; winnerOrLeader: string; detail: string };
  }[] = [];

  for (let r = 0; r < playedRounds; r += 1) {
    const standings = teams
      .map((t) => {
        const roundPoints = perTeamRoundPts[t.id]?.[r] ?? 0;
        const totalPoints = (perTeamRoundPts[t.id] ?? [])
          .slice(0, r + 1)
          .reduce((acc, v) => acc + v, 0);
        return { teamId: t.id, roundPoints, totalPoints };
      })
      .sort((a, b) => b.totalPoints - a.totalPoints || b.roundPoints - a.roundPoints);

    const byRoundPts = [...standings].sort((a, b) => b.roundPoints - a.roundPoints);
    const roundWinnerTeam = teams.find((t) => t.id === byRoundPts[0]?.teamId) ?? teams[0];
    const top1 = teams.find((t) => t.id === byRoundPts[0]?.teamId);
    const top2 = teams.find((t) => t.id === byRoundPts[1]?.teamId);
    const top3 = teams.find((t) => t.id === byRoundPts[2]?.teamId);
    const isLiveThis = liveRound === r + 1;
    const isFinalPlayed = r + 1 === playedRounds && !isLiveThis;

    cumulativeByRound.push({
      standings,
      roundLeader: roundWinnerTeam,
      roundSummary: {
        roundLabel: isLiveThis ? `Round ${r + 1} (Live)` : `Round ${r + 1}`,
        scoreLabel: `${top1?.tag ?? ''} +${byRoundPts[0]?.roundPoints ?? 0}đ • ${top2?.tag ?? ''} +${byRoundPts[1]?.roundPoints ?? 0}đ • ${top3?.tag ?? ''} +${byRoundPts[2]?.roundPoints ?? 0}đ`,
        winnerOrLeader: roundWinnerTeam?.name ?? '',
        detail:
          isFinalPlayed && earlyWinNote
            ? earlyWinNote
            : isLiveThis
              ? 'Đang thi đấu trực tiếp'
              : `Dẫn đầu BXH: ${teams.find((t) => t.id === standings[0]?.teamId)?.tag ?? ''} (${standings[0]?.totalPoints ?? 0}đ)`,
      },
    });
  }

  return Array.from({ length: totalRounds }, (_, idx) => {
    const roundNum = idx + 1;
    const isLive = liveRound === roundNum;
    const isCompleted = roundNum <= playedRounds && !isLive;
    const roundData = cumulativeByRound[idx];
    const roundWinner = roundData?.roundLeader ?? null;
    const roundWinnerRow = roundData?.standings.find((s) => s.teamId === roundWinner?.id);
    const cumLeader = roundData ? teams.find((t) => t.id === roundData.standings[0]?.teamId) : null;
    const cumRunner = roundData ? teams.find((t) => t.id === roundData.standings[1]?.teamId) : null;

    return {
      id: `${prefix}-R${roundNum}`,
      round: `${stageLabel} • Round ${roundNum}`,
      teamAId: roundData ? (roundWinner?.id ?? null) : null,
      teamBId: roundData ? (cumRunner?.id ?? null) : null,
      participantIds,
      lobbyStandings: roundData?.standings ?? [],
      scoreA: roundWinnerRow?.roundPoints ?? 0,
      scoreB: roundData?.standings[0]?.totalPoints ?? 0,
      lobbyId: `${prefix}-R${roundNum}`,
      lobbyPass: `DF${roundNum}09`,
      scheduledTime: isLive
        ? `Đang đấu • ${dateLabel}`
        : isCompleted
          ? `${17 + Math.floor(idx / 2)}:${idx % 2 === 0 ? '00' : '30'} • ${dateLabel}`
          : `Dự kiến • ${dateLabel}`,
      status: isLive ? 'live' : isCompleted ? 'completed' : 'scheduled',
      winnerId: isCompleted ? (roundWinner?.id ?? null) : null,
      liveStreamUrl: `https://youtube.com/live/${prefix.toLowerCase()}-r${roundNum}`,
      matchStats: {
        mapOrMode: `${mapName} • Hazard Operations (6 Team/Lobby)`,
        formatLabel: `Round ${roundNum}/${totalRounds} • Match Point 40đ + MandelBrick`,
        duration: isLive ? 'Đang diễn ra' : isCompleted ? '14:20' : undefined,
        mvpPlayer: roundData ? roundData.roundLeader?.members[0]?.ign : undefined,
        highlightStat:
          roundNum === playedRounds && earlyWinNote
            ? earlyWinNote
            : roundData
              ? `Thắng Round ${roundNum}: ${roundWinner?.tag ?? ''} (+${roundWinnerRow?.roundPoints ?? 0}đ) • Dẫn đầu BXH: ${cumLeader?.tag ?? ''} (${roundData.standings[0]?.totalPoints ?? 0}đ)`
              : 'Chờ đến lượt thi đấu',
      },
      roundScores: roundData
        ? cumulativeByRound.slice(0, roundNum).map((item) => item.roundSummary)
        : [],
    };
  });
}

function buildFullSwissMatches(opts: {
  prefix: string;
  teams: Team[];
  gameType: 'valorant' | 'lol';
  dateLabel: string;
  inProgressRound5?: boolean;
}): Match[] {
  const { prefix, teams, gameType, dateLabel, inProgressRound5 } = opts;
  const valMaps = ['Ascent', 'Bind', 'Haven', 'Split', 'Lotus', 'Sunset', 'Icebox'];
  const t = (idx: number) => teams[idx];
  const makePair = (
    id: string,
    round: string,
    aIdx: number,
    bIdx: number,
    isBo3: boolean,
    status: 'completed' | 'live' | 'scheduled' = 'completed'
  ): Match => {
    const teamA = t(aIdx);
    const teamB = t(bIdx);
    const singleMap = valMaps[(aIdx * 3 + bIdx) % valMaps.length];
    const isLive = status === 'live';
    const isScheduled = status === 'scheduled';
    const scoreA = isScheduled
      ? 0
      : isLive
        ? 1
        : isBo3
          ? 2
          : gameType === 'valorant'
            ? 13
            : 21 + (aIdx % 4);
    const scoreB = isScheduled
      ? 0
      : isLive
        ? 1
        : isBo3
          ? aIdx % 2 === 0
            ? 0
            : 1
          : gameType === 'valorant'
            ? 6 + (bIdx % 5)
            : 9 + (bIdx % 6);

    return {
      id,
      round,
      teamAId: teamA.id,
      teamBId: teamB.id,
      scoreA,
      scoreB,
      lobbyId: id,
      lobbyPass: `${prefix}${id.slice(-3)}`,
      scheduledTime: isLive
        ? `Đang đấu • ${dateLabel}`
        : isScheduled
          ? `20:30 • ${dateLabel}`
          : dateLabel,
      status,
      winnerId: status === 'completed' ? teamA.id : null,
      liveStreamUrl: `https://youtube.com/live/${prefix.toLowerCase()}-swiss`,
      matchStats: {
        mapOrMode:
          gameType === 'valorant'
            ? isBo3
              ? 'Ascent / Bind / Haven (BO3)'
              : `${singleMap} • Competitive 5v5`
            : "Summoner's Rift",
        formatLabel: isBo3 ? `BO3 ${round}` : `BO1 ${round}`,
        duration: isLive ? 'Đang diễn ra (Ván 3)' : isScheduled ? undefined : isBo3 ? '1:18:20' : '29:40',
        mvpPlayer: isScheduled ? undefined : teamA.members[0]?.ign,
        highlightStat: isLive
          ? 'Hòa 1-1, Ván 3 quyết định'
          : isScheduled
            ? 'Chờ lên sân'
            : `${teamA.tag} thắng ${scoreA}-${scoreB}`,
      },
      roundScores: isScheduled
        ? []
        : isBo3
          ? [
              {
                roundLabel: 'Ván 1',
                scoreLabel: gameType === 'valorant' ? '13 - 9' : '20 - 11 (28:40)',
                winnerOrLeader: teamA.name,
                detail: `${teamA.tag} mở tỉ số 1-0`,
              },
              ...(scoreB >= 1
                ? [
                    {
                      roundLabel: 'Ván 2',
                      scoreLabel: gameType === 'valorant' ? '9 - 13' : '12 - 19 (32:10)',
                      winnerOrLeader: teamB.name,
                      detail: `${teamB.tag} gỡ hòa 1-1`,
                    },
                  ]
                : []),
              ...(status === 'completed' && scoreA === 2 && scoreB === 1
                ? [
                    {
                      roundLabel: 'Ván 3',
                      scoreLabel: gameType === 'valorant' ? '13 - 8' : '23 - 13 (30:15)',
                      winnerOrLeader: teamA.name,
                      detail: `${teamA.tag} thắng chung cuộc 2-1`,
                    },
                  ]
                : status === 'completed' && scoreB === 0
                  ? [
                      {
                        roundLabel: 'Ván 2',
                        scoreLabel: gameType === 'valorant' ? '13 - 7' : '22 - 10 (29:05)',
                        winnerOrLeader: teamA.name,
                        detail: `${teamA.tag} thắng 2-0`,
                      },
                    ]
                  : []),
            ]
          : [
              {
                roundLabel: 'Ván 1',
                scoreLabel: `${scoreA} - ${scoreB}`,
                winnerOrLeader: teamA.name,
                detail: `${teamA.tag} giành chiến thắng`,
              },
            ],
    };
  };

  const r1: Match[] = [
    makePair(`${prefix}-S1-1`, 'Swiss • 0-0 (Vòng 1)', 0, 15, false),
    makePair(`${prefix}-S1-2`, 'Swiss • 0-0 (Vòng 1)', 1, 14, false),
    makePair(`${prefix}-S1-3`, 'Swiss • 0-0 (Vòng 1)', 2, 13, false),
    makePair(`${prefix}-S1-4`, 'Swiss • 0-0 (Vòng 1)', 3, 12, false),
    makePair(`${prefix}-S1-5`, 'Swiss • 0-0 (Vòng 1)', 4, 11, false),
    makePair(`${prefix}-S1-6`, 'Swiss • 0-0 (Vòng 1)', 5, 10, false),
    makePair(`${prefix}-S1-7`, 'Swiss • 0-0 (Vòng 1)', 6, 9, false),
    makePair(`${prefix}-S1-8`, 'Swiss • 0-0 (Vòng 1)', 7, 8, false),
  ];

  const r2High: Match[] = [
    makePair(`${prefix}-S2H-1`, 'Swiss • 1-0 (Vòng 2)', 0, 7, false),
    makePair(`${prefix}-S2H-2`, 'Swiss • 1-0 (Vòng 2)', 1, 6, false),
    makePair(`${prefix}-S2H-3`, 'Swiss • 1-0 (Vòng 2)', 2, 5, false),
    makePair(`${prefix}-S2H-4`, 'Swiss • 1-0 (Vòng 2)', 3, 4, false),
  ];

  const r2Low: Match[] = [
    makePair(`${prefix}-S2L-1`, 'Swiss • 0-1 (Vòng 2)', 8, 15, false),
    makePair(`${prefix}-S2L-2`, 'Swiss • 0-1 (Vòng 2)', 9, 14, false),
    makePair(`${prefix}-S2L-3`, 'Swiss • 0-1 (Vòng 2)', 10, 13, false),
    makePair(`${prefix}-S2L-4`, 'Swiss • 0-1 (Vòng 2)', 11, 12, false),
  ];

  const r3High: Match[] = [
    makePair(`${prefix}-S3H-1`, 'Swiss • 2-0 (Vòng 3)', 0, 3, true),
    makePair(`${prefix}-S3H-2`, 'Swiss • 2-0 (Vòng 3)', 1, 2, true),
  ];

  const r3Mid: Match[] = [
    makePair(`${prefix}-S3M-1`, 'Swiss • 1-1 (Vòng 3)', 4, 11, false),
    makePair(`${prefix}-S3M-2`, 'Swiss • 1-1 (Vòng 3)', 5, 10, false),
    makePair(`${prefix}-S3M-3`, 'Swiss • 1-1 (Vòng 3)', 6, 9, false),
    makePair(`${prefix}-S3M-4`, 'Swiss • 1-1 (Vòng 3)', 8, 7, false),
  ];

  const r3Low: Match[] = [
    makePair(`${prefix}-S3L-1`, 'Swiss • 0-2 (Vòng 3)', 12, 15, true),
    makePair(`${prefix}-S3L-2`, 'Swiss • 0-2 (Vòng 3)', 13, 14, true),
  ];

  const r4High: Match[] = [
    makePair(`${prefix}-S4H-1`, 'Swiss • 2-1 (Vòng 4)', 2, 8, true),
    makePair(`${prefix}-S4H-2`, 'Swiss • 2-1 (Vòng 4)', 3, 6, true),
    makePair(`${prefix}-S4H-3`, 'Swiss • 2-1 (Vòng 4)', 4, 5, true),
  ];

  const r4Low: Match[] = [
    makePair(`${prefix}-S4L-1`, 'Swiss • 1-2 (Vòng 4)', 7, 13, true),
    makePair(`${prefix}-S4L-2`, 'Swiss • 1-2 (Vòng 4)', 9, 12, true),
    makePair(`${prefix}-S4L-3`, 'Swiss • 1-2 (Vòng 4)', 10, 11, true),
  ];

  const r5Decider: Match[] = [
    makePair(`${prefix}-S5-1`, 'Swiss • 2-2 (Vòng 5 • Quyết định)', 5, 10, true, 'completed'),
    makePair(
      `${prefix}-S5-2`,
      'Swiss • 2-2 (Vòng 5 • Quyết định)',
      6,
      9,
      true,
      inProgressRound5 ? 'live' : 'completed'
    ),
    makePair(
      `${prefix}-S5-3`,
      'Swiss • 2-2 (Vòng 5 • Quyết định)',
      7,
      8,
      true,
      inProgressRound5 ? 'scheduled' : 'completed'
    ),
  ];

  return [...r1, ...r2High, ...r2Low, ...r3High, ...r3Mid, ...r3Low, ...r4High, ...r4Low, ...r5Decider];
}

function makeTeam(
  id: string,
  name: string,
  tag: string,
  captainName: string,
  opts: Partial<Team> = {}
): Team {
  const isDeltaForce = id.startsWith('df');
  const isLol = id.startsWith('lol');
  const mainCount = isDeltaForce ? 3 : 5;
  const lastWord = captainName.split(' ').pop() ?? 'Cap';
  const defaultRoles = isDeltaForce
    ? ['Assault', 'Recon', 'Support']
    : isLol
      ? ['Top', 'Jungle', 'Mid', 'ADC', 'Support']
      : ['Duelist', 'Initiator', 'Controller', 'Sentinel', 'Flex'];

  const gameRanks = isDeltaForce
    ? ['Nguyên Soái (Marshal)', 'Đại Tá (Colonel V)', 'Trung Tá (Colonel I)', 'Thiếu Tá (Major II)', 'Đại Úy (Captain I)']
    : isLol
      ? ['Thách Đấu (Challenger)', 'Đại Cao Thủ (Grandmaster)', 'Cao Thủ (Master)', 'Kim Cương I (Diamond I)', 'Lục Bảo I (Emerald I)']
      : ['Immortal II', 'Immortal I', 'Ascendant III', 'Ascendant II', 'Diamond III'];

  const subRank = isDeltaForce
    ? 'Đại Úy (Captain II)'
    : isLol
      ? 'Kim Cương II (Diamond II)'
      : 'Diamond II';

  const coachRank = isDeltaForce
    ? 'Nguyên Soái (Marshal)'
    : isLol
      ? 'Đại Cao Thủ (Grandmaster)'
      : 'Immortal II';

  const buildTrackerUrl = (ign: string) => {
    if (isDeltaForce) return undefined;
    if (isLol) {
      return `https://tracker.gg/lol/profile/riot/VN2/${encodeURIComponent(ign)}/overview`;
    }
    return `https://tracker.gg/valorant/profile/riot/${encodeURIComponent(ign)}/overview`;
  };

  const generatedMembers = opts.members ?? [
    ...Array.from({ length: mainCount }, (_, idx) => {
      const ign =
        idx === 0 ? `${tag} ${lastWord}#VN` : `${tag} ${defaultRoles[idx]}#VN${idx + 1}`;
      const rank = gameRanks[idx % gameRanks.length];
      return {
        id: `${id}-p${idx + 1}`,
        ign,
        role: 'Đội chính' as const,
        registeredRank: rank,
        trackerRank: isDeltaForce ? rank : rank,
        trackerUrl: buildTrackerUrl(ign),
        winRate: `${(52.5 + idx * 0.7).toFixed(1)}%`,
        integrityScore: 96 + (idx % 4),
      };
    }),
    (() => {
      const subIgn = `${tag} SubZero#VN`;
      return {
        id: `${id}-sub1`,
        ign: subIgn,
        role: 'Dự bị' as const,
        registeredRank: subRank,
        trackerRank: subRank,
        trackerUrl: buildTrackerUrl(subIgn),
        winRate: '50.4%',
        integrityScore: 96,
      };
    })(),
    (() => {
      const coachIgn = `Coach ${tag}#HLV`;
      return {
        id: `${id}-coach`,
        ign: coachIgn,
        role: 'HLV' as const,
        registeredRank: coachRank,
        trackerRank: coachRank,
        trackerUrl: buildTrackerUrl(coachIgn),
        winRate: '57.2%',
        integrityScore: 99,
      };
    })(),
  ];

  return {
    id,
    name,
    tag,
    captainName,
    feePaid: true,
    paymentMethod: opts.status === 'pending' ? 'VietQR • Chờ BTC duyệt' : 'VietQR • Đã xác nhận',
    status: opts.status ?? 'approved',
    seed: opts.seed,
    group: opts.group,
    points: opts.points ?? 0,
    wins: opts.wins ?? 0,
    losses: opts.losses ?? 0,
    kills: opts.kills,
    mandelBricks: opts.mandelBricks,
    roundDiff: opts.roundDiff,
    members: generatedMembers,
  };
}

export const INITIAL_TEAMS_BY_TOURNAMENT: Record<string, Team[]> = {
  // VALORANT Cycle (Top 4)
  'TOUR-VAL-01': INITIAL_TEAMS.map((t, idx) => ({
    ...t,
    points: [9, 6, 6, 3][idx] ?? 0,
    wins: [3, 2, 2, 1][idx] ?? 0,
    losses: [0, 1, 1, 2][idx] ?? 0,
    roundDiff: ['+14', '+6', '+4', '-8'][idx] ?? '0',
  })),

  // VALORANT Swiss Round (registration_open — chưa khởi tranh, 12 teams)
  'TOUR-VAL-02': [
    makeTeam('val2-1', 'Radiant Pulse', 'RDP', 'Nguyễn Minh Trí', { seed: 1 }),
    makeTeam('val2-2', 'Lotus Sentinels', 'LTS', 'Trần Hải Đăng', { seed: 2 }),
    makeTeam('val2-3', 'Mekong Vipers', 'MKV', 'Lê Hoàng Phúc', { seed: 3 }),
    makeTeam('val2-4', 'Red River Apex', 'RRA', 'Phạm Tuấn Kiệt', { seed: 4 }),
    makeTeam('val2-5', 'Sapa Frostbite', 'SFB', 'Hoàng Đức Mạnh', { seed: 5 }),
    makeTeam('val2-6', 'Hue Imperial', 'HUE', 'Tôn Thất Khải', { seed: 6 }),
    makeTeam('val2-7', 'Dalat Pine Crew', 'DPC', 'Nguyễn Tấn Lộc', { seed: 7 }),
    makeTeam('val2-8', 'Phu Quoc Sharks', 'PQS', 'Lâm Gia Bảo', { seed: 8 }),
    makeTeam('val2-9', 'Binh Thuan Dunes', 'BTD', 'Trịnh Quốc Việt', { seed: 9 }),
    makeTeam('val2-10', 'Hai Duong Titans', 'HDT', 'Vũ Đình Trọng', { seed: 10 }),
    makeTeam('val2-11', 'Can Tho Phantoms', 'CTP', 'Võ Nhật Hào', { status: 'pending', seed: 11 }),
    makeTeam('val2-12', 'Vung Tau Breakers', 'VTB', 'Đặng Quốc Khánh', { status: 'pending', seed: 12 }),
  ],

  // LoL Double Elimination (registration_open — chưa khởi tranh, 10 teams)
  'TOUR-LOL-01': [
    makeTeam('lol1-1', 'BK Esports', 'BKE', 'Ngô Gia Bảo', { seed: 1 }),
    makeTeam('lol1-2', 'FPT Rising', 'FPTR', 'Lý Thành Đạt', { seed: 2 }),
    makeTeam('lol1-3', 'UEH Guardians', 'UEH', 'Trương Minh Quân', { seed: 3 }),
    makeTeam('lol1-4', 'VNU Storm', 'VNUS', 'Phạm Công Minh', { seed: 4 }),
    makeTeam('lol1-5', 'NEU Phoenix', 'NEUP', 'Đỗ Hoàng Long', { seed: 5 }),
    makeTeam('lol1-6', 'HUST Legends', 'HUST', 'Nguyễn Quang Vinh', { seed: 6 }),
    makeTeam('lol1-7', 'TDTU Hawks', 'TDTU', 'Trần Hữu Nghĩa', { seed: 7 }),
    makeTeam('lol1-8', 'HUTECH Wolves', 'HTW', 'Lê Minh Tâm', { seed: 8 }),
    makeTeam('lol1-9', 'UIT Challengers', 'UIT', 'Huỳnh Tấn Phát', { status: 'pending', seed: 9 }),
    makeTeam('lol1-10', 'RMIT Knights', 'RMK', 'Đoàn Anh Khoa', { status: 'pending', seed: 10 }),
  ],

  // LoL Vòng bảng + Playoffs (completed — 8 teams)
  'TOUR-LOL-02': [
    makeTeam('lol2-1', 'Thang Long Titans', 'TLT', 'Bùi Đức Anh', { group: 'A', seed: 1, points: 9, wins: 3, losses: 0, roundDiff: '+6' }),
    makeTeam('lol2-2', 'Thu Duc Bears', 'TDB', 'Phan Trọng Nghĩa', { group: 'A', seed: 2, points: 6, wins: 2, losses: 1, roundDiff: '+2' }),
    makeTeam('lol2-5', 'Cau Giay Foxes', 'CGF', 'Nguyễn Hải Nam', { group: 'A', seed: 3, points: 3, wins: 1, losses: 2, roundDiff: '-3' }),
    makeTeam('lol2-6', 'Dong Nai Eagles', 'DNE', 'Trần Văn Khoa', { group: 'A', seed: 4, points: 0, wins: 0, losses: 3, roundDiff: '-5' }),
    makeTeam('lol2-3', 'Bien Hoa Sparks', 'BHS', 'Nguyễn Thành Long', { group: 'B', seed: 1, points: 9, wins: 3, losses: 0, roundDiff: '+5' }),
    makeTeam('lol2-4', 'Nha Trang Waves', 'NTW', 'Lê Duy Khang', { group: 'B', seed: 2, points: 6, wins: 2, losses: 1, roundDiff: '+1' }),
    makeTeam('lol2-7', 'Quy Nhon Sharks', 'QNS', 'Võ Minh Triết', { group: 'B', seed: 3, points: 3, wins: 1, losses: 2, roundDiff: '-2' }),
    makeTeam('lol2-8', 'Vinh City Lions', 'VCL', 'Hoàng Đình Phúc', { group: 'B', seed: 4, points: 0, wins: 0, losses: 3, roundDiff: '-4' }),
  ],

  // Delta Force Operations Cup — registration_open (chưa khởi tranh, chưa chia bảng và chưa có điểm)
  'TOUR-DF-01': [
    makeTeam('df1-1', 'Ghost Recon VN', 'GRV', 'Trần Hoàng Vũ'),
    makeTeam('df1-2', 'Aegis SpecOps', 'ASO', 'Nguyễn Tiến Dũng'),
    makeTeam('df1-3', 'Delta Viper Squad', 'DVS', 'Lê Minh Khôi'),
    makeTeam('df1-4', 'Hanoi Extraction', 'HEX', 'Phạm Đình Tú'),
    makeTeam('df1-5', 'Sài Gòn Tarkov', 'SGT', 'Vũ Quang Huy'),
    makeTeam('df1-6', 'Bình Dương Raiders', 'BDR', 'Đỗ Thanh Bình', { status: 'pending' }),
    makeTeam('df1-7', 'Mandel Hunters', 'MDH', 'Hoàng Tuấn Anh'),
    makeTeam('df1-8', 'Zero Bravo 3', 'ZB3', 'Nguyễn Văn Sơn'),
    makeTeam('df1-9', 'Nightfall Trio', 'NFT', 'Lương Thế Vinh'),
    makeTeam('df1-10', 'Highland Mercs', 'HLM', 'Ksor Y Khoa'),
    makeTeam('df1-11', 'Cần Thơ Operators', 'CTO', 'Trịnh Công Danh'),
    makeTeam('df1-12', 'Hải Phòng Strike', 'HPS', 'Bùi Thế Hùng', { status: 'pending' }),
  ],

  // Delta Force Extraction Invitational #2 — 12 teams (Unique teams)
  'TOUR-DF-02': [
    makeTeam('df2-1', 'Apex Operators', 'APX', 'Đinh Quang Minh', { group: 'A', points: 51, wins: 5, losses: 1, kills: 29, mandelBricks: 2 }),
    makeTeam('df2-2', 'Tactical 303', 'T303', 'Nguyễn Bảo Long', { group: 'A', points: 42, wins: 4, losses: 2, kills: 22, mandelBricks: 1 }),
    makeTeam('df2-3', 'Crimson Squad', 'CRS', 'Lê Hữu Phước', { group: 'A', points: 35, wins: 3, losses: 3, kills: 18, mandelBricks: 1 }),
    makeTeam('df2-4', 'Valkyrie Force', 'VKF', 'Trần Ngọc Ánh', { group: 'A', points: 27, wins: 2, losses: 4, kills: 15, mandelBricks: 0 }),
    makeTeam('df2-5', 'Pacific Ghosts', 'PCG', 'Phạm Quốc Hưng', { group: 'A', points: 21, wins: 1, losses: 5, kills: 12, mandelBricks: 0 }),
    makeTeam('df2-6', 'Steel Horizon', 'STH', 'Võ Minh Quân', { group: 'A', points: 16, wins: 1, losses: 5, kills: 9, mandelBricks: 0 }),

    makeTeam('df2-7', 'Shadow Unit 9', 'SU9', 'Hoàng Gia Khánh', { group: 'B', points: 48, wins: 5, losses: 1, kills: 27, mandelBricks: 2 }),
    makeTeam('df2-8', 'Echo Extractors', 'ECE', 'Nguyễn Đức Thịnh', { group: 'B', points: 40, wins: 3, losses: 3, kills: 21, mandelBricks: 1 }),
    makeTeam('df2-9', 'Iron Wolf Trio', 'IWT', 'Đặng Văn Lâm', { group: 'B', points: 33, wins: 2, losses: 4, kills: 17, mandelBricks: 1 }),
    makeTeam('df2-10', 'Saigon Reapers', 'SGR', 'Lý Hải Nam', { group: 'B', points: 26, wins: 2, losses: 4, kills: 14, mandelBricks: 0 }),
    makeTeam('df2-11', 'Delta Storm', 'DST', 'Bùi Anh Tuấn', { group: 'B', points: 20, wins: 1, losses: 5, kills: 11, mandelBricks: 0 }),
    makeTeam('df2-12', 'Mekong Tactical', 'MKT', 'Huỳnh Minh Nhật', { group: 'B', points: 14, wins: 0, losses: 6, kills: 8, mandelBricks: 0 }),
  ],

  // Delta Force Masters Championship #1 — 12 teams, đang đánh Chung kết Tổng (6 Team)
  'TOUR-DF-03': [
    makeTeam('df3-1', 'Titan Vanguard', 'TVG', 'Nguyễn Quang Hải', { group: 'A', points: 64, wins: 6, losses: 3, kills: 36, mandelBricks: 3 }),
    makeTeam('df3-2', 'Saigon SpecOps', 'SSO', 'Trần Minh Khang', { group: 'A', points: 57, wins: 5, losses: 4, kills: 31, mandelBricks: 2 }),
    makeTeam('df3-3', 'Red Storm Squad', 'RSS', 'Lê Quốc Đạt', { group: 'A', points: 49, wins: 4, losses: 5, kills: 25, mandelBricks: 2 }),
    makeTeam('df3-4', 'Hanoi Phantoms', 'HNP', 'Phạm Tuấn Anh', { group: 'A', points: 43, wins: 3, losses: 6, kills: 21, mandelBricks: 1 }),
    makeTeam('df3-5', 'Mekong Rangers', 'MKR', 'Võ Thành Luân', { group: 'A', points: 34, wins: 2, losses: 7, kills: 17, mandelBricks: 1 }),
    makeTeam('df3-6', 'Highland Wolves', 'HLW', 'Ksor Y Nam', { group: 'A', points: 25, wins: 1, losses: 8, kills: 13, mandelBricks: 0 }),

    makeTeam('df3-7', 'Phoenix Extraction', 'PHX', 'Đặng Hoàng Long', { group: 'B', points: 61, wins: 6, losses: 3, kills: 34, mandelBricks: 3 }),
    makeTeam('df3-8', 'Cyber Sentinel', 'CSN', 'Nguyễn Hữu Tài', { group: 'B', points: 54, wins: 5, losses: 4, kills: 29, mandelBricks: 2 }),
    makeTeam('df3-9', 'Danang Strikers', 'DNS', 'Bùi Văn Khánh', { group: 'B', points: 46, wins: 4, losses: 5, kills: 24, mandelBricks: 1 }),
    makeTeam('df3-10', 'Cantho Mercs', 'CTM', 'Huỳnh Bảo Phúc', { group: 'B', points: 38, wins: 3, losses: 6, kills: 19, mandelBricks: 1 }),
    makeTeam('df3-11', 'Haiphong Raiders', 'HPR', 'Lương Thế Anh', { group: 'B', points: 29, wins: 2, losses: 7, kills: 15, mandelBricks: 0 }),
    makeTeam('df3-12', 'Vungtau Bravo', 'VTB2', 'Trịnh Công Minh', { group: 'B', points: 22, wins: 1, losses: 8, kills: 11, mandelBricks: 0 }),
  ],

  // VALORANT Pro Circuit — Cycle Split #1 (in_progress, 8 teams: 2 bảng x 4 team)
  'TOUR-VAL-03': [
    makeTeam('val3-1', 'Saigon Storm', 'SGS', 'Nguyễn Hải Phong', { group: 'A', seed: 1, points: 9, wins: 3, losses: 0, roundDiff: '+19' }),
    makeTeam('val3-2', 'Hanoi Eclipse', 'HNE', 'Trần Minh Đức', { group: 'A', seed: 2, points: 6, wins: 2, losses: 1, roundDiff: '+8' }),
    makeTeam('val3-5', 'Hue Citadel', 'HUC', 'Hoàng Tuấn Kiệt', { group: 'A', seed: 3, points: 3, wins: 1, losses: 2, roundDiff: '-4' }),
    makeTeam('val3-7', 'Bien Hoa Knights', 'BHK', 'Đặng Văn Hùng', { group: 'A', seed: 4, points: 0, wins: 0, losses: 3, roundDiff: '-12' }),
    makeTeam('val3-3', 'Danang Apex', 'DNA', 'Lê Quốc Bảo', { group: 'B', seed: 1, points: 9, wins: 3, losses: 0, roundDiff: '+14' }),
    makeTeam('val3-4', 'Cantho Fury', 'CTF', 'Phạm Gia Khánh', { group: 'B', seed: 2, points: 6, wins: 2, losses: 1, roundDiff: '+3' }),
    makeTeam('val3-6', 'Nha Trang Pulse', 'NTP', 'Võ Đình Long', { group: 'B', seed: 3, points: 3, wins: 1, losses: 2, roundDiff: '-8' }),
    makeTeam('val3-8', 'Vung Tau Horizon', 'VTH', 'Bùi Minh Nhật', { group: 'B', seed: 4, points: 0, wins: 0, losses: 3, roundDiff: '-19' }),
  ],

  // Saigon VALORANT Masters Cup (completed, 16 teams: 4 bảng A, B, C, D x 4 team)
  'TOUR-VAL-04': [
    makeTeam('val4-1', 'Saigon Apex', 'SGA', 'Nguyễn Hoàng Long', { group: 'A', seed: 1, points: 9, wins: 3, losses: 0, roundDiff: '+16' }),
    makeTeam('val4-2', 'Thu Duc Titans', 'TDT', 'Trần Quốc Vinh', { group: 'A', seed: 2, points: 6, wins: 2, losses: 1, roundDiff: '+7' }),
    makeTeam('val4-5', 'Long An Sentinels', 'LAS', 'Võ Tấn Phát', { group: 'A', seed: 3, points: 3, wins: 1, losses: 2, roundDiff: '-6' }),
    makeTeam('val4-8', 'Cu Chi Strikers', 'CCS', 'Ngô Thanh Bình', { group: 'A', seed: 4, points: 0, wins: 0, losses: 3, roundDiff: '-17' }),

    makeTeam('val4-3', 'District 7 Phantoms', 'D7P', 'Lê Minh Tuấn', { group: 'B', seed: 1, points: 9, wins: 3, losses: 0, roundDiff: '+14' }),
    makeTeam('val4-4', 'Binh Thanh Vipers', 'BTV', 'Phạm Anh Dũng', { group: 'B', seed: 2, points: 6, wins: 2, losses: 1, roundDiff: '+5' }),
    makeTeam('val4-6', 'My Tho Sparks', 'MTS', 'Huỳnh Đức Thịnh', { group: 'B', seed: 3, points: 3, wins: 1, losses: 2, roundDiff: '-7' }),
    makeTeam('val4-7', 'Tay Ninh Hawks', 'TNH', 'Đỗ Quang Khải', { group: 'B', seed: 4, points: 0, wins: 0, losses: 3, roundDiff: '-12' }),

    makeTeam('val4-9', 'Go Vap Gunners', 'GVG', 'Nguyễn Trọng Nghĩa', { group: 'C', seed: 1, points: 9, wins: 3, losses: 0, roundDiff: '+12' }),
    makeTeam('val4-10', 'Tan Binh Wolves', 'TBW', 'Trần Đức Khải', { group: 'C', seed: 2, points: 6, wins: 2, losses: 1, roundDiff: '+4' }),
    makeTeam('val4-11', 'Phu Nhuan Blades', 'PNB', 'Lê Hoàng Tùng', { group: 'C', seed: 3, points: 3, wins: 1, losses: 2, roundDiff: '-5' }),
    makeTeam('val4-12', 'Hoc Mon Raiders', 'HMR', 'Phạm Quốc Hưng', { group: 'C', seed: 4, points: 0, wins: 0, losses: 3, roundDiff: '-11' }),

    makeTeam('val4-13', 'Binh Duong Aces', 'BDA', 'Võ Minh Quân', { group: 'D', seed: 1, points: 9, wins: 3, losses: 0, roundDiff: '+15' }),
    makeTeam('val4-14', 'Dong Nai Phoenix', 'DNP', 'Hoàng Gia Khánh', { group: 'D', seed: 2, points: 6, wins: 2, losses: 1, roundDiff: '+6' }),
    makeTeam('val4-15', 'Bien Hoa Sparks', 'BHS2', 'Đặng Văn Lâm', { group: 'D', seed: 3, points: 3, wins: 1, losses: 2, roundDiff: '-8' }),
    makeTeam('val4-16', 'Vung Tau Sharks', 'VTS', 'Bùi Anh Tuấn', { group: 'D', seed: 4, points: 0, wins: 0, losses: 3, roundDiff: '-13' }),
  ],

  // Vietnam University VALORANT Open (registration_open, 10/12 teams)
  'TOUR-VAL-05': [
    makeTeam('val5-1', 'BK Hanoi Blaze', 'BKH', 'Nguyễn Tiến Đạt', { seed: 1 }),
    makeTeam('val5-2', 'FPT Danang Wings', 'FDW', 'Trần Công Hậu', { seed: 2 }),
    makeTeam('val5-3', 'UEF Saigon Aces', 'UEF', 'Lê Bảo Nam', { seed: 3 }),
    makeTeam('val5-4', 'Tôn Đức Thắng Foxes', 'TDTF', 'Phạm Minh Khôi', { seed: 4 }),
    makeTeam('val5-5', 'NEU Valor Squad', 'NEUV', 'Hoàng Gia Huy', { seed: 5 }),
    makeTeam('val5-6', 'HCMUT Cyber Lions', 'HCL', 'Trương Tuấn Anh', { seed: 6 }),
    makeTeam('val5-7', 'Cantho University Crew', 'CTU', 'Võ Nhật Minh', { seed: 7 }),
    makeTeam('val5-8', 'Hue Sciences Phoenix', 'HSP', 'Nguyễn Quốc Thịnh', { seed: 8 }),
    makeTeam('val5-9', 'Hutech Breakers', 'HTB', 'Vũ Hoàng Sơn', { status: 'pending', seed: 9 }),
    makeTeam('val5-10', 'VLU Phantoms', 'VLU', 'Đoàn Gia Huy', { status: 'pending', seed: 10 }),
  ],

  // Aegis LoL Challenger Series — Playoffs (in_progress, 8 teams: 2 bảng x 4 team)
  'TOUR-LOL-03': [
    makeTeam('lol3-1', 'Saigon Royal', 'SGRL', 'Nguyễn Hữu Phúc', { group: 'A', seed: 1, points: 9, wins: 3, losses: 0, roundDiff: '+6' }),
    makeTeam('lol3-3', 'Danang Titans', 'DNT', 'Lê Văn Trường', { group: 'A', seed: 2, points: 6, wins: 2, losses: 1, roundDiff: '+2' }),
    makeTeam('lol3-5', 'Hue Emperors', 'HUE2', 'Hoàng Đình Khôi', { group: 'A', seed: 3, points: 3, wins: 1, losses: 2, roundDiff: '-3' }),
    makeTeam('lol3-7', 'Dalat Knights', 'DLK', 'Đặng Thanh Tùng', { group: 'A', seed: 4, points: 0, wins: 0, losses: 3, roundDiff: '-5' }),
    makeTeam('lol3-2', 'Hanoi Dragons', 'HND', 'Trần Nhật Minh', { group: 'B', seed: 1, points: 9, wins: 3, losses: 0, roundDiff: '+5' }),
    makeTeam('lol3-4', 'Cantho Guardians', 'CTG', 'Phạm Quốc Bảo', { group: 'B', seed: 2, points: 6, wins: 2, losses: 1, roundDiff: '+1' }),
    makeTeam('lol3-6', 'Haiphong Pirates', 'HPP', 'Vũ Đức Mạnh', { group: 'B', seed: 3, points: 3, wins: 1, losses: 2, roundDiff: '-2' }),
    makeTeam('lol3-8', 'Vinh Falcons', 'VLF', 'Bùi Quang Huy', { group: 'B', seed: 4, points: 0, wins: 0, losses: 3, roundDiff: '-4' }),
  ],

  // Mekong LoL Weekend Cup #3 (in_progress, 12 teams: loại 4 đội, Top 8 vào Playoffs Nhánh thắng - Nhánh thua)
  'TOUR-LOL-04': [
    makeTeam('lol4-1', 'Mekong Legends', 'MKL', 'Nguyễn Tấn Tài', { group: 'A', seed: 1, points: 12, wins: 4, losses: 1, roundDiff: '+7' }),
    makeTeam('lol4-2', 'An Giang Tigers', 'AGT', 'Trần Minh Quân', { group: 'A', seed: 2, points: 9, wins: 3, losses: 2, roundDiff: '+4' }),
    makeTeam('lol4-3', 'Kien Giang Sharks', 'KGS', 'Lê Hoàng Nam', { group: 'A', seed: 3, points: 9, wins: 3, losses: 2, roundDiff: '+2' }),
    makeTeam('lol4-4', 'Dong Thap Lotus', 'DTL', 'Nguyễn Hữu Trí', { group: 'A', seed: 4, points: 6, wins: 2, losses: 3, roundDiff: '-1' }),
    makeTeam('lol4-5', 'Soc Trang Wolves', 'STW', 'Phạm Duy Khánh', { group: 'A', seed: 5, points: 3, wins: 1, losses: 4, roundDiff: '-5' }),
    makeTeam('lol4-6', 'Hau Giang Hawks', 'HGH', 'Trần Thanh Phong', { group: 'A', seed: 6, points: 3, wins: 1, losses: 4, roundDiff: '-7' }),
    makeTeam('lol4-7', 'Vinh Long Phoenix', 'VLP', 'Võ Thành Đạt', { group: 'B', seed: 1, points: 15, wins: 5, losses: 0, roundDiff: '+9' }),
    makeTeam('lol4-8', 'Ben Tre Coconut', 'BTC', 'Huỳnh Gia Bảo', { group: 'B', seed: 2, points: 9, wins: 3, losses: 2, roundDiff: '+3' }),
    makeTeam('lol4-9', 'Tra Vinh Eagles', 'TVE', 'Đỗ Quốc Hưng', { group: 'B', seed: 3, points: 9, wins: 3, losses: 2, roundDiff: '+1' }),
    makeTeam('lol4-10', 'Long An Sentinels', 'LAS2', 'Lê Văn Bình', { group: 'B', seed: 4, points: 6, wins: 2, losses: 3, roundDiff: '-2' }),
    makeTeam('lol4-11', 'Bac Lieu Knights', 'BLK', 'Ngô Văn Thắng', { group: 'B', seed: 5, points: 3, wins: 1, losses: 4, roundDiff: '-5' }),
    makeTeam('lol4-12', 'Ca Mau Voyagers', 'CMV', 'Phan Minh Đức', { group: 'B', seed: 6, points: 0, wins: 0, losses: 5, roundDiff: '-6' }),
  ],

  // Delta Force Havoc Warfare Open (completed, 12 teams)
  'TOUR-DF-04': [
    makeTeam('df4-1', 'Apex Vanguard', 'APV', 'Nguyễn Minh Khôi', { group: 'A', points: 68, wins: 7, losses: 2, kills: 39, mandelBricks: 4 }),
    makeTeam('df4-2', 'Iron Sentinel', 'IRS', 'Trần Quốc Trung', { group: 'A', points: 59, wins: 6, losses: 3, kills: 32, mandelBricks: 2 }),
    makeTeam('df4-3', 'Shadow Recon', 'SHR', 'Lê Anh Tuấn', { group: 'A', points: 50, wins: 5, losses: 4, kills: 26, mandelBricks: 2 }),
    makeTeam('df4-4', 'Delta Foxtrot', 'DFX', 'Phạm Văn Sơn', { group: 'A', points: 41, wins: 4, losses: 5, kills: 21, mandelBricks: 1 }),
    makeTeam('df4-5', 'Saigon Operators', 'SGO', 'Võ Hoàng Phúc', { group: 'A', points: 33, wins: 3, losses: 6, kills: 16, mandelBricks: 1 }),
    makeTeam('df4-6', 'Hue Tactical', 'HUT', 'Hoàng Gia Hưng', { group: 'A', points: 24, wins: 2, losses: 7, kills: 12, mandelBricks: 0 }),

    makeTeam('df4-7', 'Crimson Extraction', 'CRE', 'Đặng Quang Vinh', { group: 'B', points: 63, wins: 6, losses: 3, kills: 35, mandelBricks: 3 }),
    makeTeam('df4-8', 'Hanoi Strike Force', 'HSF', 'Nguyễn Đức Minh', { group: 'B', points: 55, wins: 5, losses: 4, kills: 29, mandelBricks: 2 }),
    makeTeam('df4-9', 'Danang Mercs', 'DNM', 'Bùi Thế Tài', { group: 'B', points: 47, wins: 4, losses: 5, kills: 24, mandelBricks: 1 }),
    makeTeam('df4-10', 'Cantho Bravo', 'CTB', 'Huỳnh Minh Trí', { group: 'B', points: 36, wins: 3, losses: 6, kills: 18, mandelBricks: 1 }),
    makeTeam('df4-11', 'Nha Trang Ghosts', 'NTG', 'Lương Văn Hải', { group: 'B', points: 28, wins: 2, losses: 7, kills: 14, mandelBricks: 0 }),
    makeTeam('df4-12', 'Bien Hoa Raiders', 'BHR', 'Trịnh Hoàng Nam', { group: 'B', points: 19, wins: 1, losses: 8, kills: 10, mandelBricks: 0 }),
  ],

  // VALORANT Swiss Masters Split #2 (in_progress, 16 teams: 3W vào Vòng loại, 3L bị loại)
  'TOUR-VAL-06': [
    makeTeam('val6-1', 'Saigon Phoenix', 'SGPX', 'Nguyễn Hoàng Anh', { seed: 1, points: 9, wins: 3, losses: 0, roundDiff: '+19' }),
    makeTeam('val6-2', 'Hanoi Sentinel', 'HNS', 'Trần Quốc Hưng', { seed: 2, points: 9, wins: 3, losses: 0, roundDiff: '+16' }),
    makeTeam('val6-3', 'Danang Valor', 'DNV', 'Lê Minh Khôi', { seed: 3, points: 9, wins: 3, losses: 1, roundDiff: '+11' }),
    makeTeam('val6-4', 'Cantho Vipers', 'CTV', 'Phạm Tuấn Đạt', { seed: 4, points: 9, wins: 3, losses: 1, roundDiff: '+8' }),
    makeTeam('val6-5', 'Hue Strikers', 'HUS', 'Hoàng Gia Bảo', { seed: 5, points: 9, wins: 3, losses: 1, roundDiff: '+6' }),
    makeTeam('val6-6', 'Nha Trang Aces', 'NTA', 'Võ Đình Nam', { seed: 6, points: 6, wins: 2, losses: 2, roundDiff: '+3' }),
    makeTeam('val6-7', 'Vung Tau Storm', 'VTS2', 'Đặng Quang Vinh', { seed: 7, points: 6, wins: 2, losses: 2, roundDiff: '+1' }),
    makeTeam('val6-8', 'Bien Hoa Wolves', 'BHW', 'Bùi Minh Quân', { seed: 8, points: 6, wins: 2, losses: 2, roundDiff: '0' }),
    makeTeam('val6-9', 'Dalat Eagles', 'DLE', 'Nguyễn Tấn Phát', { seed: 9, points: 6, wins: 2, losses: 2, roundDiff: '-1' }),
    makeTeam('val6-10', 'Thu Duc Sparks', 'TDS', 'Trần Công Minh', { seed: 10, points: 6, wins: 2, losses: 2, roundDiff: '-2' }),
    makeTeam('val6-11', 'Long An Raiders', 'LAR', 'Lê Văn Hậu', { seed: 11, points: 6, wins: 2, losses: 2, roundDiff: '-3' }),
    makeTeam('val6-12', 'My Tho Titans', 'MTT', 'Phạm Duy Khánh', { seed: 12, points: 3, wins: 1, losses: 3, roundDiff: '-7' }),
    makeTeam('val6-13', 'Tay Ninh Knights', 'TNK', 'Võ Hoàng Long', { seed: 13, points: 3, wins: 1, losses: 3, roundDiff: '-9' }),
    makeTeam('val6-14', 'Vinh City Hawks', 'VCH', 'Huỳnh Bảo Phúc', { seed: 14, points: 3, wins: 1, losses: 3, roundDiff: '-11' }),
    makeTeam('val6-15', 'Quy Nhon Sharks', 'QNS2', 'Đỗ Thanh Bình', { seed: 15, points: 0, wins: 0, losses: 3, roundDiff: '-14' }),
    makeTeam('val6-16', 'Ca Mau Phantoms', 'CMP', 'Ngô Văn Thắng', { seed: 16, points: 0, wins: 0, losses: 3, roundDiff: '-17' }),
  ],

  // LoL Vietnam Swiss Championship (completed, 16 teams: 8 đội 3W vào Vòng loại, 8 đội 3L bị loại)
  'TOUR-LOL-05': [
    makeTeam('lol5-1', 'Saigon Legends', 'SGL', 'Nguyễn Hữu Tài', { seed: 1, points: 9, wins: 3, losses: 0, roundDiff: '+6' }),
    makeTeam('lol5-2', 'Hanoi Kings', 'HNK', 'Trần Nhật Long', { seed: 2, points: 9, wins: 3, losses: 0, roundDiff: '+5' }),
    makeTeam('lol5-3', 'Danang Phoenix', 'DNP2', 'Lê Quốc Đạt', { seed: 3, points: 9, wins: 3, losses: 1, roundDiff: '+4' }),
    makeTeam('lol5-4', 'Cantho Dragons', 'CTD', 'Phạm Minh Khang', { seed: 4, points: 9, wins: 3, losses: 1, roundDiff: '+3' }),
    makeTeam('lol5-5', 'Hue Guardians', 'HUG', 'Hoàng Tuấn Anh', { seed: 5, points: 9, wins: 3, losses: 1, roundDiff: '+2' }),
    makeTeam('lol5-6', 'Nha Trang Lions', 'NTL', 'Võ Văn Khoa', { seed: 6, points: 9, wins: 3, losses: 2, roundDiff: '+2' }),
    makeTeam('lol5-7', 'Bien Hoa Tigers', 'BHT', 'Đặng Đình Phúc', { seed: 7, points: 9, wins: 3, losses: 2, roundDiff: '+1' }),
    makeTeam('lol5-8', 'Vung Tau Falcons', 'VTF', 'Bùi Quang Hải', { seed: 8, points: 9, wins: 3, losses: 2, roundDiff: '+1' }),
    makeTeam('lol5-9', 'Dalat Bears', 'DLB', 'Nguyễn Văn Sơn', { seed: 9, points: 6, wins: 2, losses: 3, roundDiff: '-1' }),
    makeTeam('lol5-10', 'Thu Duc Wolves', 'TDW', 'Trần Gia Huy', { seed: 10, points: 6, wins: 2, losses: 3, roundDiff: '-2' }),
    makeTeam('lol5-11', 'Long An Sparks', 'LAS3', 'Lê Bảo Long', { seed: 11, points: 6, wins: 2, losses: 3, roundDiff: '-2' }),
    makeTeam('lol5-12', 'My Tho Eagles', 'MTE', 'Phạm Công Vinh', { seed: 12, points: 3, wins: 1, losses: 3, roundDiff: '-3' }),
    makeTeam('lol5-13', 'Tay Ninh Foxes', 'TNF', 'Võ Minh Triết', { seed: 13, points: 3, wins: 1, losses: 3, roundDiff: '-4' }),
    makeTeam('lol5-14', 'Vinh City Owls', 'VCO', 'Huỳnh Tấn Lộc', { seed: 14, points: 3, wins: 1, losses: 3, roundDiff: '-4' }),
    makeTeam('lol5-15', 'Quy Nhon Wolves', 'QNW', 'Đỗ Minh Trí', { seed: 15, points: 0, wins: 0, losses: 3, roundDiff: '-4' }),
    makeTeam('lol5-16', 'Ca Mau Sharks', 'CMS', 'Ngô Thanh Tùng', { seed: 16, points: 0, wins: 0, losses: 3, roundDiff: '-4' }),
  ],
};

export const INITIAL_MATCHES_BY_TOURNAMENT: Record<string, Match[]> = {
  'TOUR-VAL-01': INITIAL_MATCHES,
  'TOUR-VAL-02': [],
  'TOUR-LOL-01': [],
  'TOUR-LOL-02': [
    ...buildGroupStageMatches(INITIAL_TEAMS_BY_TOURNAMENT['TOUR-LOL-02'], 'LOL2', 'lol', '29/11/2026'),
    {
      id: 'LOL2-SF1',
      round: 'Bán kết 1',
      teamAId: 'lol2-1',
      teamBId: 'lol2-4',
      scoreA: 2,
      scoreB: 0,
      lobbyId: 'LOL-PO-01',
      lobbyPass: 'CLASH1',
      scheduledTime: '14:00 • 29/11/2026',
      status: 'completed',
      winnerId: 'lol2-1',
      liveStreamUrl: 'https://youtube.com/live/lol-clash8-sf1',
      matchStats: {
        mapOrMode: "Summoner's Rift • 5v5 Draft",
        formatLabel: 'BO3 Playoffs',
        duration: '58:20 (2 Ván)',
        mvpPlayer: 'TLT TitanMid',
        highlightStat: '14/2/19 KDA Tổng',
      },
      roundScores: [
        { roundLabel: 'Ván 1', scoreLabel: '18 - 7 (27:45)', winnerOrLeader: 'Thang Long Titans', detail: 'TLT kiểm soát 4 Rồng & Baron phút 24' },
        { roundLabel: 'Ván 2', scoreLabel: '22 - 11 (30:35)', winnerOrLeader: 'Thang Long Titans', detail: 'TLT dứt điểm 2-0 vào Chung kết' },
      ],
    },
    {
      id: 'LOL2-SF2',
      round: 'Bán kết 2',
      teamAId: 'lol2-2',
      teamBId: 'lol2-3',
      scoreA: 1,
      scoreB: 2,
      lobbyId: 'LOL-PO-02',
      lobbyPass: 'CLASH2',
      scheduledTime: '16:00 • 29/11/2026',
      status: 'completed',
      winnerId: 'lol2-3',
      liveStreamUrl: 'https://youtube.com/live/lol-clash8-sf2',
      matchStats: {
        mapOrMode: "Summoner's Rift • 5v5 Draft",
        formatLabel: 'BO3 Playoffs',
        duration: '1:36:10 (3 Ván)',
        mvpPlayer: 'BHS SparkADC',
        highlightStat: '21/5/16 KDA Tổng',
      },
      roundScores: [
        { roundLabel: 'Ván 1', scoreLabel: '15 - 12 (31:10)', winnerOrLeader: 'Thu Duc Bears', detail: 'TDB dẫn trước 1-0' },
        { roundLabel: 'Ván 2', scoreLabel: '9 - 19 (29:40)', winnerOrLeader: 'Bien Hoa Sparks', detail: 'BHS gỡ hòa 1-1' },
        { roundLabel: 'Ván 3', scoreLabel: '14 - 20 (35:20)', winnerOrLeader: 'Bien Hoa Sparks', detail: 'BHS lội ngược dòng 2-1' },
      ],
    },
    {
      id: 'LOL2-FIN',
      round: 'Chung kết',
      teamAId: 'lol2-1',
      teamBId: 'lol2-3',
      scoreA: 3,
      scoreB: 1,
      lobbyId: 'LOL-PO-FIN',
      lobbyPass: 'CLASHFIN',
      scheduledTime: '19:00 • 29/11/2026',
      status: 'completed',
      winnerId: 'lol2-1',
      liveStreamUrl: 'https://youtube.com/live/lol-clash8-final',
      matchStats: {
        mapOrMode: "Summoner's Rift • 5v5 Draft",
        formatLabel: 'BO5 Chung kết Tổng',
        duration: '2:08:45 (4 Ván)',
        mvpPlayer: 'TLT TitanMid (Finals MVP)',
        highlightStat: '68% Tỉ lệ tham gia hạ gục',
      },
      roundScores: [
        { roundLabel: 'Ván 1', scoreLabel: '19 - 8 (28:15)', winnerOrLeader: 'Thang Long Titans', detail: 'TLT mở tỉ số 1-0' },
        { roundLabel: 'Ván 2', scoreLabel: '13 - 17 (34:50)', winnerOrLeader: 'Bien Hoa Sparks', detail: 'BHS cân bằng 1-1' },
        { roundLabel: 'Ván 3', scoreLabel: '21 - 9 (31:05)', winnerOrLeader: 'Thang Long Titans', detail: 'TLT vươn lên 2-1' },
        { roundLabel: 'Ván 4', scoreLabel: '24 - 12 (34:35)', winnerOrLeader: 'Thang Long Titans', detail: 'TLT vô địch với tỉ số 3-1' },
      ],
    },
  ],
  'TOUR-DF-01': [],
  'TOUR-DF-02': [
    ...buildDeltaForceStageRounds({
      prefix: 'DF2-GA',
      stageLabel: 'Vòng bảng A',
      teams: INITIAL_TEAMS_BY_TOURNAMENT['TOUR-DF-02'].filter((t) => t.group === 'A'),
      totalRounds: 9,
      playedRounds: 7,
      liveRound: 7,
      mapName: 'Zero Dam',
      dateLabel: '03/12/2026',
    }),
    ...buildDeltaForceStageRounds({
      prefix: 'DF2-GB',
      stageLabel: 'Vòng bảng B',
      teams: INITIAL_TEAMS_BY_TOURNAMENT['TOUR-DF-02'].filter((t) => t.group === 'B'),
      totalRounds: 9,
      playedRounds: 7,
      liveRound: 7,
      mapName: 'Brakkesh',
      dateLabel: '03/12/2026',
    }),
    {
      id: 'DF2-PLAYIN',
      round: 'Vòng vớt (Play-in • 6 Team)',
      teamAId: null,
      teamBId: null,
      participantIds: [],
      scoreA: 0,
      scoreB: 0,
      lobbyId: 'DF2-PLAYIN-01',
      lobbyPass: 'EXTPI6',
      scheduledTime: '21:30 • Sau khi kết thúc Vòng bảng A & B',
      status: 'scheduled',
      winnerId: null,
      liveStreamUrl: 'https://youtube.com/live/deltaforce-inv2-playin',
      matchStats: {
        mapOrMode: 'Space City • Hazard Operations (6 Team/Lobby)',
        formatLabel: 'Hạng 3, 4, 5 Bảng A & B → Chọn Top 2 vào Chung kết',
      },
      roundScores: [],
    },
    {
      id: 'DF2-FIN',
      round: 'Chung kết Tổng (6 Team)',
      teamAId: null,
      teamBId: null,
      participantIds: [],
      scoreA: 0,
      scoreB: 0,
      lobbyId: 'DF2-FIN-6T',
      lobbyPass: 'EXTFIN',
      scheduledTime: '22:30 • Sau Vòng vớt (Tối đa 9 Rounds)',
      status: 'scheduled',
      winnerId: null,
      liveStreamUrl: 'https://youtube.com/live/deltaforce-inv2-final',
      matchStats: {
        mapOrMode: 'Zero Dam / Space City • 6 Team Lobby',
        formatLabel: 'Match Point 40đ (Nếu đạt trước Round 6 & lấy Brick → Win ngay)',
      },
      roundScores: [],
    },
  ],
  'TOUR-DF-03': [
    ...buildDeltaForceStageRounds({
      prefix: 'DF3-GA',
      stageLabel: 'Vòng bảng A',
      teams: INITIAL_TEAMS_BY_TOURNAMENT['TOUR-DF-03'].filter((t) => t.group === 'A'),
      totalRounds: 8,
      playedRounds: 8,
      mapName: 'Zero Dam',
      dateLabel: '02/12/2026',
      earlyWinNote: 'TVG đạt Match Point & giải mã MandelBrick ở Round 8',
    }),
    ...buildDeltaForceStageRounds({
      prefix: 'DF3-GB',
      stageLabel: 'Vòng bảng B',
      teams: INITIAL_TEAMS_BY_TOURNAMENT['TOUR-DF-03'].filter((t) => t.group === 'B'),
      totalRounds: 9,
      playedRounds: 9,
      mapName: 'Brakkesh',
      dateLabel: '02/12/2026',
    }),
    ...buildDeltaForceStageRounds({
      prefix: 'DF3-PLAYIN',
      stageLabel: 'Vòng vớt',
      teams: INITIAL_TEAMS_BY_TOURNAMENT['TOUR-DF-03'].filter((t) =>
        ['df3-3', 'df3-9', 'df3-4', 'df3-10', 'df3-5', 'df3-11'].includes(t.id)
      ),
      totalRounds: 6,
      playedRounds: 6,
      mapName: 'Space City',
      dateLabel: '02/12/2026',
      earlyWinNote: 'RSS & DNS giành 2 vé vào Chung kết Tổng',
    }),
    ...buildDeltaForceStageRounds({
      prefix: 'DF3-FIN',
      stageLabel: 'Chung kết Tổng',
      teams: INITIAL_TEAMS_BY_TOURNAMENT['TOUR-DF-03'].filter((t) =>
        ['df3-1', 'df3-2', 'df3-7', 'df3-8', 'df3-3', 'df3-9'].includes(t.id)
      ),
      totalRounds: 9,
      playedRounds: 6,
      liveRound: 6,
      mapName: 'Zero Dam / Space City',
      dateLabel: '04/12/2026',
    }),
  ],
  'TOUR-VAL-03': [
    ...buildGroupStageMatches(INITIAL_TEAMS_BY_TOURNAMENT['TOUR-VAL-03'], 'VAL3', 'valorant', '03/12/2026'),
    {
      id: 'VAL3-SF1',
      round: 'Bán kết 1',
      teamAId: 'val3-1',
      teamBId: 'val3-4',
      scoreA: 1,
      scoreB: 0,
      lobbyId: 'VAL3-SF-01',
      lobbyPass: 'PRO01',
      scheduledTime: '18:00 • Đang đấu Ván 2',
      status: 'live',
      winnerId: null,
      liveStreamUrl: 'https://youtube.com/live/val-cycle-sf1',
      matchStats: { mapOrMode: 'Sunset • Competitive 5v5', formatLabel: 'BO3 Vòng loại', duration: 'Đang diễn ra (Ván 2)', mvpPlayer: 'SGS Phong#VN', highlightStat: '22/11/5 KDA' },
      roundScores: [
        { roundLabel: 'Ván 1 (Ascent)', scoreLabel: '13 - 9', winnerOrLeader: 'Saigon Storm', detail: 'SGS dẫn trước 1-0' },
      ],
    },
    {
      id: 'VAL3-SF2',
      round: 'Bán kết 2',
      teamAId: 'val3-3',
      teamBId: 'val3-2',
      scoreA: 0,
      scoreB: 0,
      lobbyId: 'VAL3-SF-02',
      lobbyPass: 'PRO02',
      scheduledTime: '19:30 • Hôm nay',
      status: 'scheduled',
      winnerId: null,
      liveStreamUrl: 'https://youtube.com/live/val-cycle-sf2',
      matchStats: { mapOrMode: 'Lotus / Haven (Veto)', formatLabel: 'BO3 Vòng loại' },
      roundScores: [],
    },
    {
      id: 'VAL3-FIN',
      round: 'Chung kết',
      teamAId: null,
      teamBId: null,
      scoreA: 0,
      scoreB: 0,
      lobbyId: 'VAL3-FIN-01',
      lobbyPass: 'PROFIN',
      scheduledTime: '22:00 • Chờ 2 trận Bán kết',
      status: 'scheduled',
      winnerId: null,
      liveStreamUrl: 'https://youtube.com/live/val-cycle-fin',
      matchStats: { mapOrMode: 'Veto 5 Map', formatLabel: 'BO5 Chung kết' },
      roundScores: [],
    },
  ],
  'TOUR-VAL-04': [
    ...buildGroupStageMatches(INITIAL_TEAMS_BY_TOURNAMENT['TOUR-VAL-04'], 'VAL4', 'valorant', '27/11/2026'),
    {
      id: 'VAL4-QF1',
      round: 'Vòng loại • Tứ kết 1',
      teamAId: 'val4-1',
      teamBId: 'val4-4',
      scoreA: 2,
      scoreB: 0,
      lobbyId: 'VAL4-QF1',
      lobbyPass: 'SGMQF1',
      scheduledTime: '11:30 • 27/11/2026',
      status: 'completed',
      winnerId: 'val4-1',
      liveStreamUrl: 'https://youtube.com/live/sg-masters-qf1',
      matchStats: { mapOrMode: 'Bind / Haven', formatLabel: 'BO3 Tứ kết', duration: '1:12:40', mvpPlayer: 'SGA Long#VN', highlightStat: 'SGA thắng 2-0' },
      roundScores: [
        { roundLabel: 'Ván 1 (Bind)', scoreLabel: '13 - 8', winnerOrLeader: 'Saigon Apex', detail: 'SGA mở tỉ số 1-0' },
        { roundLabel: 'Ván 2 (Haven)', scoreLabel: '13 - 6', winnerOrLeader: 'Saigon Apex', detail: 'SGA thắng 2-0 tiến vào Bán kết' },
      ],
    },
    {
      id: 'VAL4-QF2',
      round: 'Vòng loại • Tứ kết 2',
      teamAId: 'val4-3',
      teamBId: 'val4-2',
      scoreA: 1,
      scoreB: 2,
      lobbyId: 'VAL4-QF2',
      lobbyPass: 'SGMQF2',
      scheduledTime: '12:30 • 27/11/2026',
      status: 'completed',
      winnerId: 'val4-2',
      liveStreamUrl: 'https://youtube.com/live/sg-masters-qf2',
      matchStats: { mapOrMode: 'Ascent / Lotus / Split', formatLabel: 'BO3 Tứ kết', duration: '1:45:10', mvpPlayer: 'TDT Vinh#VN', highlightStat: 'TDT thắng 2-1' },
      roundScores: [
        { roundLabel: 'Ván 1 (Ascent)', scoreLabel: '13 - 10', winnerOrLeader: 'District 7 Phantoms', detail: 'D7P dẫn 1-0' },
        { roundLabel: 'Ván 2 (Lotus)', scoreLabel: '8 - 13', winnerOrLeader: 'Thu Duc Titans', detail: 'TDT gỡ hòa 1-1' },
        { roundLabel: 'Ván 3 (Split)', scoreLabel: '9 - 13', winnerOrLeader: 'Thu Duc Titans', detail: 'TDT ngược dòng 2-1 vào Bán kết' },
      ],
    },
    {
      id: 'VAL4-QF3',
      round: 'Vòng loại • Tứ kết 3',
      teamAId: 'val4-9',
      teamBId: 'val4-14',
      scoreA: 2,
      scoreB: 1,
      lobbyId: 'VAL4-QF3',
      lobbyPass: 'SGMQF3',
      scheduledTime: '13:00 • 27/11/2026',
      status: 'completed',
      winnerId: 'val4-9',
      liveStreamUrl: 'https://youtube.com/live/sg-masters-qf3',
      matchStats: { mapOrMode: 'Sunset / Split / Bind', formatLabel: 'BO3 Tứ kết', duration: '1:39:00', mvpPlayer: 'GVG Nghĩa#VN', highlightStat: 'GVG thắng 2-1' },
      roundScores: [
        { roundLabel: 'Ván 1 (Sunset)', scoreLabel: '13 - 9', winnerOrLeader: 'Go Vap Gunners', detail: 'GVG dẫn 1-0' },
        { roundLabel: 'Ván 2 (Split)', scoreLabel: '10 - 13', winnerOrLeader: 'Dong Nai Phoenix', detail: 'DNP gỡ hòa 1-1' },
        { roundLabel: 'Ván 3 (Bind)', scoreLabel: '13 - 7', winnerOrLeader: 'Go Vap Gunners', detail: 'GVG thắng 2-1 vào Bán kết' },
      ],
    },
    {
      id: 'VAL4-QF4',
      round: 'Vòng loại • Tứ kết 4',
      teamAId: 'val4-13',
      teamBId: 'val4-10',
      scoreA: 2,
      scoreB: 0,
      lobbyId: 'VAL4-QF4',
      lobbyPass: 'SGMQF4',
      scheduledTime: '13:30 • 27/11/2026',
      status: 'completed',
      winnerId: 'val4-13',
      liveStreamUrl: 'https://youtube.com/live/sg-masters-qf4',
      matchStats: { mapOrMode: 'Bind / Ascent', formatLabel: 'BO3 Tứ kết', duration: '1:08:30', mvpPlayer: 'BDA Quân#VN', highlightStat: 'BDA thắng 2-0' },
      roundScores: [
        { roundLabel: 'Ván 1 (Bind)', scoreLabel: '13 - 7', winnerOrLeader: 'Binh Duong Aces', detail: 'BDA dẫn 1-0' },
        { roundLabel: 'Ván 2 (Ascent)', scoreLabel: '13 - 9', winnerOrLeader: 'Binh Duong Aces', detail: 'BDA thắng 2-0 vào Bán kết' },
      ],
    },
    {
      id: 'VAL4-SF1',
      round: 'Bán kết 1',
      teamAId: 'val4-1',
      teamBId: 'val4-4',
      scoreA: 2,
      scoreB: 0,
      lobbyId: 'VAL4-SF1',
      lobbyPass: 'SGM01',
      scheduledTime: '14:00 • 27/11/2026',
      status: 'completed',
      winnerId: 'val4-1',
      liveStreamUrl: 'https://youtube.com/live/sg-masters-sf1',
      matchStats: { mapOrMode: 'Bind / Haven', formatLabel: 'BO3', duration: '1:18:20', mvpPlayer: 'SGA Long#VN', highlightStat: '41/22/9 KDA' },
      roundScores: [
        { roundLabel: 'Ván 1 (Bind)', scoreLabel: '13 - 7', winnerOrLeader: 'Saigon Apex', detail: 'SGA thắng nhanh' },
        { roundLabel: 'Ván 2 (Haven)', scoreLabel: '13 - 10', winnerOrLeader: 'Saigon Apex', detail: 'SGA thắng 2-0' },
      ],
    },
    {
      id: 'VAL4-SF2',
      round: 'Bán kết 2',
      teamAId: 'val4-2',
      teamBId: 'val4-3',
      scoreA: 2,
      scoreB: 1,
      lobbyId: 'VAL4-SF2',
      lobbyPass: 'SGM02',
      scheduledTime: '16:30 • 27/11/2026',
      status: 'completed',
      winnerId: 'val4-2',
      liveStreamUrl: 'https://youtube.com/live/sg-masters-sf2',
      matchStats: { mapOrMode: 'Ascent / Split / Lotus', formatLabel: 'BO3', duration: '2:05:10', mvpPlayer: 'TDT Vinh#VN', highlightStat: '56/39/14 KDA' },
      roundScores: [
        { roundLabel: 'Ván 1', scoreLabel: '13 - 11', winnerOrLeader: 'Thu Duc Titans', detail: 'TDT mở tỉ số' },
        { roundLabel: 'Ván 2', scoreLabel: '9 - 13', winnerOrLeader: 'District 7 Phantoms', detail: 'D7P gỡ hòa 1-1' },
        { roundLabel: 'Ván 3', scoreLabel: '13 - 8', winnerOrLeader: 'Thu Duc Titans', detail: 'TDT vào Chung kết' },
      ],
    },
    {
      id: 'VAL4-FIN',
      round: 'Chung kết',
      teamAId: 'val4-1',
      teamBId: 'val4-2',
      scoreA: 3,
      scoreB: 1,
      lobbyId: 'VAL4-FIN',
      lobbyPass: 'SGMFIN',
      scheduledTime: '19:30 • 27/11/2026',
      status: 'completed',
      winnerId: 'val4-1',
      liveStreamUrl: 'https://youtube.com/live/sg-masters-final',
      matchStats: { mapOrMode: 'Ascent / Bind / Haven / Split', formatLabel: 'BO5 Chung kết', duration: '2:45:00', mvpPlayer: 'SGA Long#VN', highlightStat: 'Finals MVP • 284 ACS' },
      roundScores: [
        { roundLabel: 'Ván 1', scoreLabel: '13 - 8', winnerOrLeader: 'Saigon Apex', detail: 'SGA dẫn 1-0' },
        { roundLabel: 'Ván 2', scoreLabel: '10 - 13', winnerOrLeader: 'Thu Duc Titans', detail: 'TDT gỡ hòa 1-1' },
        { roundLabel: 'Ván 3', scoreLabel: '13 - 6', winnerOrLeader: 'Saigon Apex', detail: 'SGA vươn lên 2-1' },
        { roundLabel: 'Ván 4', scoreLabel: '13 - 9', winnerOrLeader: 'Saigon Apex', detail: 'SGA vô địch 3-1' },
      ],
    },
  ],
  'TOUR-VAL-05': [],
  'TOUR-LOL-03': [
    ...buildGroupStageMatches(INITIAL_TEAMS_BY_TOURNAMENT['TOUR-LOL-03'], 'LOL3', 'lol', '02/12/2026'),
    {
      id: 'LOL3-SF1',
      round: 'Bán kết 1',
      teamAId: 'lol3-1',
      teamBId: 'lol3-4',
      scoreA: 2,
      scoreB: 1,
      lobbyId: 'LOL3-SF1',
      lobbyPass: 'CHAL01',
      scheduledTime: '16:00 • 02/12/2026',
      status: 'completed',
      winnerId: 'lol3-1',
      liveStreamUrl: 'https://youtube.com/live/lol-chal-sf1',
      matchStats: { mapOrMode: "Summoner's Rift • 5v5 Draft", formatLabel: 'BO3 Bán kết', duration: '1:32:00', mvpPlayer: 'SGRL Phúc#VN', highlightStat: '19/4/22 KDA' },
      roundScores: [
        { roundLabel: 'Ván 1', scoreLabel: '22 - 11 (28:40)', winnerOrLeader: 'Saigon Royal', detail: 'SGRL mở tỉ số 1-0' },
        { roundLabel: 'Ván 2', scoreLabel: '12 - 19 (33:10)', winnerOrLeader: 'Cantho Guardians', detail: 'CTG gỡ hòa 1-1' },
        { roundLabel: 'Ván 3', scoreLabel: '25 - 10 (30:10)', winnerOrLeader: 'Saigon Royal', detail: 'SGRL vào Chung kết' },
      ],
    },
    {
      id: 'LOL3-SF2',
      round: 'Bán kết 2',
      teamAId: 'lol3-2',
      teamBId: 'lol3-3',
      scoreA: 2,
      scoreB: 0,
      lobbyId: 'LOL3-SF2',
      lobbyPass: 'CHAL02',
      scheduledTime: '18:00 • 02/12/2026',
      status: 'completed',
      winnerId: 'lol3-2',
      liveStreamUrl: 'https://youtube.com/live/lol-chal-sf2',
      matchStats: { mapOrMode: "Summoner's Rift • 5v5 Draft", formatLabel: 'BO3 Bán kết', duration: '1:01:15', mvpPlayer: 'HND Minh#VN', highlightStat: '15/1/18 KDA' },
      roundScores: [
        { roundLabel: 'Ván 1', scoreLabel: '18 - 7 (29:20)', winnerOrLeader: 'Hanoi Dragons', detail: 'HND dẫn 1-0' },
        { roundLabel: 'Ván 2', scoreLabel: '21 - 12 (31:55)', winnerOrLeader: 'Hanoi Dragons', detail: 'HND thắng 2-0 vào Chung kết' },
      ],
    },
    {
      id: 'LOL3-FIN',
      round: 'Chung kết Tổng (Bo5)',
      teamAId: 'lol3-1',
      teamBId: 'lol3-2',
      scoreA: 2,
      scoreB: 1,
      lobbyId: 'LOL3-FIN',
      lobbyPass: 'CHALFIN',
      scheduledTime: '20:00 • Đang đấu Ván 4/5',
      status: 'live',
      winnerId: null,
      liveStreamUrl: 'https://youtube.com/live/lol-chal-final',
      matchStats: { mapOrMode: "Summoner's Rift • 5v5 Draft", formatLabel: 'BO5 Chung kết Tổng', duration: 'Đang diễn ra (Ván 4)', mvpPlayer: 'SGRL Phúc#VN', highlightStat: 'SGRL đang dẫn 2-1' },
      roundScores: [
        { roundLabel: 'Ván 1', scoreLabel: '21 - 9 (28:10)', winnerOrLeader: 'Saigon Royal', detail: 'SGRL mở tỉ số 1-0' },
        { roundLabel: 'Ván 2', scoreLabel: '11 - 18 (33:40)', winnerOrLeader: 'Hanoi Dragons', detail: 'HND cân bằng 1-1' },
        { roundLabel: 'Ván 3', scoreLabel: '24 - 14 (31:20)', winnerOrLeader: 'Saigon Royal', detail: 'SGRL chạm Match Point 2-1' },
      ],
    },
  ],
  'TOUR-LOL-04': [
    ...buildGroupStageMatches(INITIAL_TEAMS_BY_TOURNAMENT['TOUR-LOL-04'], 'LOL4', 'lol', '04/12/2026', {
      lastMatchLive: true,
    }),
    ...[
      { round: 'Tứ kết 1', teamAId: 'lol4-1', teamBId: 'lol4-10' }, // MKL (#1A chắc suất) vs LAS2 (#4B đã xong)
      { round: 'Tứ kết 2', teamAId: 'lol4-7', teamBId: null }, // VLP (#1B toàn thắng 5-0) vs TBD (chờ trận quyết định #4A đang live)
      { round: 'Tứ kết 3', teamAId: 'lol4-2', teamBId: 'lol4-9' }, // AGT (#2A) vs TVE (#3B)
      { round: 'Tứ kết 4', teamAId: 'lol4-8', teamBId: 'lol4-3' }, // BTC (#2B) vs KGS (#3A)
    ].map((qf, idx) => ({
      id: `LOL4-QF${idx + 1}`,
      round: `Vòng loại • ${qf.round}`,
      teamAId: qf.teamAId,
      teamBId: qf.teamBId,
      scoreA: 0,
      scoreB: 0,
      lobbyId: `LOL4-QF0${idx + 1}`,
      lobbyPass: `MKGQF${idx + 1}`,
      scheduledTime: '20:30 • Chờ trận cuối Vòng bảng A',
      status: 'scheduled' as const,
      winnerId: null,
      liveStreamUrl: 'https://youtube.com/live/mekong-lol-playoffs',
      matchStats: { mapOrMode: "Summoner's Rift", formatLabel: 'BO3 Vòng loại' },
      roundScores: [],
    })),
    ...['Bán kết 1', 'Bán kết 2'].map((round, idx) => ({
      id: `LOL4-SF${idx + 1}`,
      round,
      teamAId: null,
      teamBId: null,
      scoreA: 0,
      scoreB: 0,
      lobbyId: `LOL4-SF0${idx + 1}`,
      lobbyPass: `MKGSF${idx + 1}`,
      scheduledTime: '21:15 • Chờ Tứ kết',
      status: 'scheduled' as const,
      winnerId: null,
      liveStreamUrl: 'https://youtube.com/live/mekong-lol-playoffs',
      matchStats: { mapOrMode: "Summoner's Rift", formatLabel: 'BO3 Bán kết' },
      roundScores: [],
    })),
    {
      id: 'LOL4-FIN',
      round: 'Chung kết',
      teamAId: null,
      teamBId: null,
      scoreA: 0,
      scoreB: 0,
      lobbyId: 'LOL4-FIN-01',
      lobbyPass: 'MKGFIN',
      scheduledTime: '22:00 • Chờ Bán kết',
      status: 'scheduled',
      winnerId: null,
      liveStreamUrl: 'https://youtube.com/live/mekong-lol-final',
      matchStats: { mapOrMode: "Summoner's Rift", formatLabel: 'BO3 Chung kết' },
      roundScores: [],
    },
  ],
  'TOUR-VAL-06': [
    ...buildFullSwissMatches({
      prefix: 'VAL6',
      teams: INITIAL_TEAMS_BY_TOURNAMENT['TOUR-VAL-06'],
      gameType: 'valorant',
      dateLabel: '04/12/2026',
      inProgressRound5: true,
    }),
    {
      id: 'VAL6-QF1',
      round: 'Vòng loại • Tứ kết 1',
      teamAId: 'val6-1',
      teamBId: null,
      scoreA: 0,
      scoreB: 0,
      lobbyId: 'VAL6-QF01',
      lobbyPass: 'V6QF1',
      scheduledTime: '21:30 • Chờ vòng 2-2 Swiss',
      status: 'scheduled',
      winnerId: null,
      liveStreamUrl: 'https://youtube.com/live/val6-playoffs',
      matchStats: { mapOrMode: 'Veto 3 Map', formatLabel: 'BO3 Tứ kết (SGPX 3-0 đã chắc suất)' },
      roundScores: [],
    },
    {
      id: 'VAL6-QF2',
      round: 'Vòng loại • Tứ kết 2',
      teamAId: 'val6-2',
      teamBId: null,
      scoreA: 0,
      scoreB: 0,
      lobbyId: 'VAL6-QF02',
      lobbyPass: 'V6QF2',
      scheduledTime: '21:30 • Chờ vòng 2-2 Swiss',
      status: 'scheduled',
      winnerId: null,
      liveStreamUrl: 'https://youtube.com/live/val6-playoffs',
      matchStats: { mapOrMode: 'Veto 3 Map', formatLabel: 'BO3 Tứ kết (HNS 3-0 đã chắc suất)' },
      roundScores: [],
    },
    {
      id: 'VAL6-QF3',
      round: 'Vòng loại • Tứ kết 3',
      teamAId: 'val6-3',
      teamBId: 'val6-6',
      scoreA: 0,
      scoreB: 0,
      lobbyId: 'VAL6-QF03',
      lobbyPass: 'V6QF3',
      scheduledTime: '21:30 • DNV (3-1) vs NTA (3-2)',
      status: 'scheduled',
      winnerId: null,
      liveStreamUrl: 'https://youtube.com/live/val6-playoffs',
      matchStats: { mapOrMode: 'Veto 3 Map', formatLabel: 'BO3 Tứ kết' },
      roundScores: [],
    },
    {
      id: 'VAL6-QF4',
      round: 'Vòng loại • Tứ kết 4',
      teamAId: 'val6-4',
      teamBId: 'val6-5',
      scoreA: 0,
      scoreB: 0,
      lobbyId: 'VAL6-QF04',
      lobbyPass: 'V6QF4',
      scheduledTime: '21:30 • CTV (3-1) vs HUS (3-1)',
      status: 'scheduled',
      winnerId: null,
      liveStreamUrl: 'https://youtube.com/live/val6-playoffs',
      matchStats: { mapOrMode: 'Veto 3 Map', formatLabel: 'BO3 Tứ kết' },
      roundScores: [],
    },
    {
      id: 'VAL6-SF1',
      round: 'Bán kết 1',
      teamAId: null,
      teamBId: null,
      scoreA: 0,
      scoreB: 0,
      lobbyId: 'VAL6-SF01',
      lobbyPass: 'V6SF1',
      scheduledTime: 'Chờ Tứ kết',
      status: 'scheduled',
      winnerId: null,
      liveStreamUrl: 'https://youtube.com/live/val6-playoffs',
      matchStats: { mapOrMode: 'Veto 3 Map', formatLabel: 'BO3 Bán kết' },
      roundScores: [],
    },
    {
      id: 'VAL6-SF2',
      round: 'Bán kết 2',
      teamAId: null,
      teamBId: null,
      scoreA: 0,
      scoreB: 0,
      lobbyId: 'VAL6-SF02',
      lobbyPass: 'V6SF2',
      scheduledTime: 'Chờ Tứ kết',
      status: 'scheduled',
      winnerId: null,
      liveStreamUrl: 'https://youtube.com/live/val6-playoffs',
      matchStats: { mapOrMode: 'Veto 3 Map', formatLabel: 'BO3 Bán kết' },
      roundScores: [],
    },
    {
      id: 'VAL6-FIN',
      round: 'Chung kết',
      teamAId: null,
      teamBId: null,
      scoreA: 0,
      scoreB: 0,
      lobbyId: 'VAL6-FIN',
      lobbyPass: 'V6FIN',
      scheduledTime: 'Chờ Bán kết',
      status: 'scheduled',
      winnerId: null,
      liveStreamUrl: 'https://youtube.com/live/val6-final',
      matchStats: { mapOrMode: 'Veto 5 Map', formatLabel: 'BO5 Chung kết' },
      roundScores: [],
    },
  ],
  'TOUR-LOL-05': [
    ...buildFullSwissMatches({
      prefix: 'LOL5',
      teams: INITIAL_TEAMS_BY_TOURNAMENT['TOUR-LOL-05'],
      gameType: 'lol',
      dateLabel: '25/11/2026',
    }),
    {
      id: 'LOL5-QF1',
      round: 'Vòng loại • Tứ kết 1',
      teamAId: 'lol5-1',
      teamBId: 'lol5-8',
      scoreA: 2,
      scoreB: 0,
      lobbyId: 'LOL5-QF01',
      lobbyPass: 'L5QF1',
      scheduledTime: '17:00 • 25/11/2026',
      status: 'completed',
      winnerId: 'lol5-1',
      liveStreamUrl: 'https://youtube.com/live/lol5-playoffs',
      matchStats: { mapOrMode: "Summoner's Rift", formatLabel: 'BO3 Tứ kết', duration: '57:30', mvpPlayer: 'SGL Tài#VN', highlightStat: 'SGL thắng 2-0' },
      roundScores: [
        { roundLabel: 'Ván 1', scoreLabel: '20 - 7 (27:10)', winnerOrLeader: 'Saigon Legends', detail: 'SGL dẫn 1-0' },
        { roundLabel: 'Ván 2', scoreLabel: '18 - 10 (30:20)', winnerOrLeader: 'Saigon Legends', detail: 'SGL vào Bán kết' },
      ],
    },
    {
      id: 'LOL5-QF2',
      round: 'Vòng loại • Tứ kết 2',
      teamAId: 'lol5-4',
      teamBId: 'lol5-5',
      scoreA: 2,
      scoreB: 1,
      lobbyId: 'LOL5-QF02',
      lobbyPass: 'L5QF2',
      scheduledTime: '17:00 • 25/11/2026',
      status: 'completed',
      winnerId: 'lol5-4',
      liveStreamUrl: 'https://youtube.com/live/lol5-playoffs',
      matchStats: { mapOrMode: "Summoner's Rift", formatLabel: 'BO3 Tứ kết', duration: '1:29:00', mvpPlayer: 'CTD Khang#VN', highlightStat: 'CTD thắng 2-1' },
      roundScores: [
        { roundLabel: 'Ván 1', scoreLabel: '18 - 11 (29:20)', winnerOrLeader: 'Cantho Dragons', detail: 'CTD dẫn 1-0' },
        { roundLabel: 'Ván 2', scoreLabel: '10 - 19 (31:40)', winnerOrLeader: 'Hue Guardians', detail: 'HUG gỡ hòa 1-1' },
        { roundLabel: 'Ván 3', scoreLabel: '22 - 13 (28:00)', winnerOrLeader: 'Cantho Dragons', detail: 'CTD thắng 2-1 vào Bán kết' },
      ],
    },
    {
      id: 'LOL5-QF3',
      round: 'Vòng loại • Tứ kết 3',
      teamAId: 'lol5-2',
      teamBId: 'lol5-7',
      scoreA: 2,
      scoreB: 0,
      lobbyId: 'LOL5-QF03',
      lobbyPass: 'L5QF3',
      scheduledTime: '17:30 • 25/11/2026',
      status: 'completed',
      winnerId: 'lol5-2',
      liveStreamUrl: 'https://youtube.com/live/lol5-playoffs',
      matchStats: { mapOrMode: "Summoner's Rift", formatLabel: 'BO3 Tứ kết', duration: '58:10', mvpPlayer: 'HNK Long#VN', highlightStat: 'HNK thắng 2-0' },
      roundScores: [
        { roundLabel: 'Ván 1', scoreLabel: '21 - 8 (28:30)', winnerOrLeader: 'Hanoi Kings', detail: 'HNK dẫn 1-0' },
        { roundLabel: 'Ván 2', scoreLabel: '19 - 10 (29:40)', winnerOrLeader: 'Hanoi Kings', detail: 'HNK thắng 2-0 vào Bán kết' },
      ],
    },
    {
      id: 'LOL5-QF4',
      round: 'Vòng loại • Tứ kết 4',
      teamAId: 'lol5-3',
      teamBId: 'lol5-6',
      scoreA: 2,
      scoreB: 1,
      lobbyId: 'LOL5-QF04',
      lobbyPass: 'L5QF4',
      scheduledTime: '17:30 • 25/11/2026',
      status: 'completed',
      winnerId: 'lol5-3',
      liveStreamUrl: 'https://youtube.com/live/lol5-playoffs',
      matchStats: { mapOrMode: "Summoner's Rift", formatLabel: 'BO3 Tứ kết', duration: '1:33:20', mvpPlayer: 'DNP2 Đạt#VN', highlightStat: 'DNP2 thắng 2-1' },
      roundScores: [
        { roundLabel: 'Ván 1', scoreLabel: '17 - 12 (30:10)', winnerOrLeader: 'Danang Phoenix', detail: 'DNP2 dẫn 1-0' },
        { roundLabel: 'Ván 2', scoreLabel: '11 - 20 (32:50)', winnerOrLeader: 'Nha Trang Lions', detail: 'NTL gỡ hòa 1-1' },
        { roundLabel: 'Ván 3', scoreLabel: '24 - 14 (30:20)', winnerOrLeader: 'Danang Phoenix', detail: 'DNP2 thắng 2-1 vào Bán kết' },
      ],
    },
    {
      id: 'LOL5-SF1',
      round: 'Bán kết 1',
      teamAId: 'lol5-1',
      teamBId: 'lol5-4',
      scoreA: 2,
      scoreB: 1,
      lobbyId: 'LOL5-SF01',
      lobbyPass: 'L5SF1',
      scheduledTime: '18:30 • 25/11/2026',
      status: 'completed',
      winnerId: 'lol5-1',
      liveStreamUrl: 'https://youtube.com/live/lol5-playoffs',
      matchStats: { mapOrMode: "Summoner's Rift", formatLabel: 'BO3 Bán kết', duration: '1:31:00', mvpPlayer: 'SGL Tài#VN', highlightStat: 'SGL thắng 2-1' },
      roundScores: [
        { roundLabel: 'Ván 1', scoreLabel: '22 - 10 (29:15)', winnerOrLeader: 'Saigon Legends', detail: 'SGL dẫn 1-0' },
        { roundLabel: 'Ván 2', scoreLabel: '13 - 19 (32:25)', winnerOrLeader: 'Cantho Dragons', detail: 'CTD gỡ hòa 1-1' },
        { roundLabel: 'Ván 3', scoreLabel: '23 - 11 (29:20)', winnerOrLeader: 'Saigon Legends', detail: 'SGL thắng 2-1 tiến vào Chung kết' },
      ],
    },
    {
      id: 'LOL5-SF2',
      round: 'Bán kết 2',
      teamAId: 'lol5-2',
      teamBId: 'lol5-3',
      scoreA: 2,
      scoreB: 0,
      lobbyId: 'LOL5-SF02',
      lobbyPass: 'L5SF2',
      scheduledTime: '19:30 • 25/11/2026',
      status: 'completed',
      winnerId: 'lol5-2',
      liveStreamUrl: 'https://youtube.com/live/lol5-playoffs',
      matchStats: { mapOrMode: "Summoner's Rift", formatLabel: 'BO3 Bán kết', duration: '1:02:15', mvpPlayer: 'HNK Long#VN', highlightStat: 'HNK thắng 2-0' },
      roundScores: [
        { roundLabel: 'Ván 1', scoreLabel: '20 - 9 (30:05)', winnerOrLeader: 'Hanoi Kings', detail: 'HNK dẫn 1-0' },
        { roundLabel: 'Ván 2', scoreLabel: '18 - 11 (32:10)', winnerOrLeader: 'Hanoi Kings', detail: 'HNK thắng 2-0 vào Chung kết' },
      ],
    },
    {
      id: 'LOL5-FIN',
      round: 'Chung kết',
      teamAId: 'lol5-1',
      teamBId: 'lol5-2',
      scoreA: 3,
      scoreB: 2,
      lobbyId: 'LOL5-FIN',
      lobbyPass: 'L5FIN',
      scheduledTime: '21:00 • 25/11/2026',
      status: 'completed',
      winnerId: 'lol5-1',
      liveStreamUrl: 'https://youtube.com/live/lol5-final',
      matchStats: { mapOrMode: "Summoner's Rift", formatLabel: 'BO5 Chung kết', duration: '2:38:00', mvpPlayer: 'SGL Tài#VN (Finals MVP)', highlightStat: 'SGL vô địch 3-2' },
      roundScores: [
        { roundLabel: 'Ván 1', scoreLabel: '21 - 14 (31:10)', winnerOrLeader: 'Saigon Legends', detail: 'SGL 1-0' },
        { roundLabel: 'Ván 2', scoreLabel: '12 - 19 (32:50)', winnerOrLeader: 'Hanoi Kings', detail: 'HNK 1-1' },
        { roundLabel: 'Ván 3', scoreLabel: '20 - 11 (29:40)', winnerOrLeader: 'Saigon Legends', detail: 'SGL 2-1' },
        { roundLabel: 'Ván 4', scoreLabel: '15 - 22 (34:00)', winnerOrLeader: 'Hanoi Kings', detail: 'HNK 2-2' },
        { roundLabel: 'Ván 5', scoreLabel: '24 - 16 (30:20)', winnerOrLeader: 'Saigon Legends', detail: 'SGL vô địch 3-2!' },
      ],
    },
  ],
  'TOUR-DF-04': [
    ...buildDeltaForceStageRounds({
      prefix: 'DF4-GA',
      stageLabel: 'Vòng bảng A',
      teams: INITIAL_TEAMS_BY_TOURNAMENT['TOUR-DF-04'].filter((t) => t.group === 'A'),
      totalRounds: 8,
      playedRounds: 8,
      mapName: 'Zero Dam',
      dateLabel: '26/11/2026',
      earlyWinNote: 'APV đạt Match Point & giải mã MandelBrick ở Round 8',
    }),
    ...buildDeltaForceStageRounds({
      prefix: 'DF4-GB',
      stageLabel: 'Vòng bảng B',
      teams: INITIAL_TEAMS_BY_TOURNAMENT['TOUR-DF-04'].filter((t) => t.group === 'B'),
      totalRounds: 9,
      playedRounds: 9,
      mapName: 'Brakkesh',
      dateLabel: '26/11/2026',
    }),
    ...buildDeltaForceStageRounds({
      prefix: 'DF4-PLAYIN',
      stageLabel: 'Vòng vớt',
      teams: INITIAL_TEAMS_BY_TOURNAMENT['TOUR-DF-04'].filter((t) =>
        ['df4-3', 'df4-9', 'df4-4', 'df4-10', 'df4-5', 'df4-11'].includes(t.id)
      ),
      totalRounds: 6,
      playedRounds: 6,
      mapName: 'Space City',
      dateLabel: '26/11/2026',
      earlyWinNote: 'SHR & DNM giành 2 vé cuối vào Chung kết',
    }),
    ...buildDeltaForceStageRounds({
      prefix: 'DF4-FIN',
      stageLabel: 'Chung kết Tổng',
      teams: INITIAL_TEAMS_BY_TOURNAMENT['TOUR-DF-04'].filter((t) =>
        ['df4-1', 'df4-2', 'df4-7', 'df4-8', 'df4-3', 'df4-9'].includes(t.id)
      ),
      totalRounds: 6,
      playedRounds: 6,
      mapName: 'Zero Dam / Space City',
      dateLabel: '26/11/2026',
      earlyWinNote: 'APV đạt Match Point trước Round 6 & giải mã MandelBrick ở Round 6 để vô địch',
    }),
  ],
};
