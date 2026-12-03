import type { Match, Team } from '../types/tournament';
import { INITIAL_MATCHES, INITIAL_TEAMS } from './mockData';

function makeTeam(
  id: string,
  name: string,
  tag: string,
  captainName: string,
  opts: Partial<Team> = {}
): Team {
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
    members: opts.members ?? [
      {
        id: `${id}-p1`,
        ign: `${tag} ${captainName.split(' ').pop() ?? 'Cap'}#VN`,
        role: 'Đội chính',
        registeredRank: 'Diamond II',
        trackerRank: 'Diamond II',
        winRate: '54.0%',
        integrityScore: 97,
      },
    ],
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

  // VALORANT Swiss Round (registration_open — chưa khởi tranh nên chưa có điểm/bảng xếp hạng)
  'TOUR-VAL-02': [
    makeTeam('val2-1', 'Radiant Pulse', 'RDP', 'Nguyễn Minh Trí', { seed: 1 }),
    makeTeam('val2-2', 'Lotus Sentinels', 'LTS', 'Trần Hải Đăng', { seed: 2 }),
    makeTeam('val2-3', 'Mekong Vipers', 'MKV', 'Lê Hoàng Phúc', { seed: 3 }),
    makeTeam('val2-4', 'Red River Apex', 'RRA', 'Phạm Tuấn Kiệt', { seed: 4 }),
    makeTeam('val2-5', 'Can Tho Phantoms', 'CTP', 'Võ Nhật Hào', { status: 'pending', seed: 5 }),
    makeTeam('val2-6', 'Vung Tau Breakers', 'VTB', 'Đặng Quốc Khánh', { status: 'pending', seed: 6 }),
  ],

  // LoL Double Elimination (registration_open — chưa khởi tranh)
  'TOUR-LOL-01': [
    makeTeam('lol1-1', 'BK Esports', 'BKE', 'Ngô Gia Bảo', { seed: 1 }),
    makeTeam('lol1-2', 'FPT Rising', 'FPTR', 'Lý Thành Đạt', { seed: 2 }),
    makeTeam('lol1-3', 'UEH Guardians', 'UEH', 'Trương Minh Quân', { seed: 3 }),
    makeTeam('lol1-4', 'UIT Challengers', 'UIT', 'Huỳnh Tấn Phát', { status: 'pending', seed: 4 }),
    makeTeam('lol1-5', 'RMIT Knights', 'RMK', 'Đoàn Anh Khoa', { status: 'pending', seed: 5 }),
  ],

  // LoL Vòng bảng + Playoffs (Unique teams)
  'TOUR-LOL-02': [
    makeTeam('lol2-1', 'Thang Long Titans', 'TLT', 'Bùi Đức Anh', { group: 'A', seed: 1, points: 9, wins: 3, losses: 0, roundDiff: '+6' }),
    makeTeam('lol2-2', 'Thu Duc Bears', 'TDB', 'Phan Trọng Nghĩa', { group: 'A', seed: 2, points: 6, wins: 2, losses: 1, roundDiff: '+2' }),
    makeTeam('lol2-3', 'Bien Hoa Sparks', 'BHS', 'Nguyễn Thành Long', { group: 'B', seed: 3, points: 6, wins: 2, losses: 1, roundDiff: '+3' }),
    makeTeam('lol2-4', 'Nha Trang Waves', 'NTW', 'Lê Duy Khang', { group: 'B', seed: 4, points: 3, wins: 1, losses: 2, roundDiff: '-2' }),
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
};

export const INITIAL_MATCHES_BY_TOURNAMENT: Record<string, Match[]> = {
  'TOUR-VAL-01': INITIAL_MATCHES,
  'TOUR-VAL-02': [],
  'TOUR-LOL-01': [],
  'TOUR-LOL-02': [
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
    },
  ],
  'TOUR-DF-01': [],
  'TOUR-DF-02': [
    {
      id: 'DF2-GA-R7',
      round: 'Bán kết 1',
      teamAId: 'df2-1',
      teamBId: 'df2-2',
      scoreA: 51,
      scoreB: 42,
      lobbyId: 'DF2-GRPA-R7',
      lobbyPass: 'EXT07',
      scheduledTime: '20:00 • Round 7/9',
      status: 'live',
      winnerId: null,
    },
    {
      id: 'DF2-GB-R7',
      round: 'Bán kết 2',
      teamAId: 'df2-7',
      teamBId: 'df2-8',
      scoreA: 48,
      scoreB: 40,
      lobbyId: 'DF2-GRPB-R7',
      lobbyPass: 'EXT08',
      scheduledTime: '20:30 • Round 7/9',
      status: 'live',
      winnerId: null,
    },
    {
      id: 'DF2-FIN',
      round: 'Chung kết',
      teamAId: 'df2-1',
      teamBId: 'df2-7',
      scoreA: 0,
      scoreB: 0,
      lobbyId: 'DF2-FIN-R9',
      lobbyPass: 'EXTFIN',
      scheduledTime: '22:00 • Round 9/9',
      status: 'scheduled',
      winnerId: null,
    },
  ],
};
