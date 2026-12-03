import type {
  DisputeTicket,
  GameDiscipline,
  Match,
  Team,
  TournamentConfig,
  TournamentFormat,
} from '../types/tournament';

export const GAME_CATALOG: Record<
  GameDiscipline,
  {
    id: GameDiscipline;
    name: string;
    shortName: string;
    subtitle: string;
    defaultSquadRule: string;
    defaultMaxTeams: number;
    allowedFormats: TournamentFormat[];
    officialRules: string[];
  }
> = {
  valorant: {
    id: 'valorant',
    name: 'VALORANT',
    shortName: 'VALORANT',
    subtitle: 'FPS Chiến thuật 5v5 • Swiss Round, Vòng loại & Cycle',
    defaultSquadRule: '5 thành viên chính thức (tối đa 6 người/đội)',
    defaultMaxTeams: 16,
    allowedFormats: ['Cycle (Top 4)', 'Swiss Round', 'Vòng loại'],
    officialRules: [
      'Giải 4 team: Chỉ thi đấu Vòng loại trực tiếp (Single Elimination / Knockout).',
      'Giải từ 8 team trở lên: Có Vòng bảng (Cycle / Swiss Round) chọn Top 4 vào Vòng loại trực tiếp.',
      'Chống gian lận Tracker & Riot ID bằng Trọng tài AI.',
    ],
  },
  lol: {
    id: 'lol',
    name: 'League of Legends',
    shortName: 'LoL',
    subtitle: 'MOBA 5v5 • Double Elimination & Vòng bảng Playoffs',
    defaultSquadRule: '5 thành viên chính thức (tối đa 7 người/đội)',
    defaultMaxTeams: 16,
    allowedFormats: ['Double Elimination', 'Vòng bảng + Playoffs', 'Single Elimination'],
    officialRules: [
      'Thể thức Double Elimination: Nhánh thắng – Nhánh thua, Chung kết tổng Bo5.',
      'Vòng bảng + Playoffs: Chia bảng đấu vòng tròn Bo1, Top 2 mỗi bảng vào Playoffs Bo3.',
      'Bắt buộc khóa tài khoản Riot ID đúng với hồ sơ đăng ký.',
    ],
  },
  delta_force: {
    id: 'delta_force',
    name: 'Delta Force',
    shortName: 'Delta Force',
    subtitle: 'Extraction 3v3v3 • Cố định 12 Team • Bảng A, B (9 Rounds) + Vòng vớt',
    defaultSquadRule: '3 thành viên chính thức (đăng ký tối đa 4 người/team)',
    defaultMaxTeams: 12,
    allowedFormats: ['Vòng bảng A/B (9 Rounds)'],
    officialRules: [
      'Chỉ áp dụng thể thức 12 team: mỗi team 3 người chính thức (đăng ký tối đa 4 người/team gồm 1 dự bị).',
      'Vòng bảng A & B (6 team/bảng, đánh 9 round): Top 2 mỗi bảng (4 team) vào thẳng Chung kết.',
      'Vòng vớt chọn 2 team cuối: 6 team xếp hạng 3, 4, 5 của mỗi bảng đánh với nhau chọn 2 suất còn lại (hạng 6 bị loại).',
      'Tính điểm: +1đ/hạ gục, +1đ/2M tài sản & điểm MandelBrick; chạm 40đ + giải mã MandelBrick thắng tức thì.',
    ],
  },
};

export const INITIAL_TOURNAMENTS: TournamentConfig[] = [
  {
    id: 'TOUR-VAL-01',
    gameId: 'valorant',
    name: 'Aegis VALORANT Knockout — 4 Teams',
    game: 'VALORANT',
    format: 'Single Elimination',
    entryFee: 200000,
    prizePool: 10000000,
    maxTeams: 4,
    registeredCount: 4,
    squadRule: '5 thành viên chính thức (tối đa 6 người/đội)',
    description:
      'Giải đấu 4 team áp dụng thể thức Vòng loại trực tiếp (Bán kết → Chung kết), xác minh bảng điểm bằng Trọng tài AI.',
    rulesSummary: GAME_CATALOG.valorant.officialRules,
    status: 'in_progress',
    createdAt: '03/12/2026 09:00',
  },
  {
    id: 'TOUR-VAL-02',
    gameId: 'valorant',
    name: 'VALORANT Community Swiss Qualifier',
    game: 'VALORANT',
    format: 'Swiss Round',
    entryFee: 150000,
    prizePool: 8000000,
    maxTeams: 16,
    registeredCount: 10,
    squadRule: '5 thành viên chính thức (tối đa 6 người/đội)',
    description:
      'Vòng loại Swiss Round 5 lượt đấu, chọn 4 đội có hiệu số tốt nhất bước vào vòng Cycle.',
    rulesSummary: GAME_CATALOG.valorant.officialRules,
    status: 'registration_open',
    createdAt: '06/12/2026 19:00',
  },
  {
    id: 'TOUR-LOL-01',
    gameId: 'lol',
    name: 'Vietnam Campus Legends — LoL Open',
    game: 'League of Legends',
    format: 'Double Elimination',
    entryFee: 150000,
    prizePool: 15000000,
    maxTeams: 16,
    registeredCount: 11,
    squadRule: '5 thành viên chính thức (tối đa 7 người/đội)',
    description:
      'Giải đấu Liên Minh Huyền Thoại nhánh thắng – nhánh thua dành cho các đội tuyển cộng đồng & sinh viên.',
    rulesSummary: GAME_CATALOG.lol.officialRules,
    status: 'registration_open',
    createdAt: '07/12/2026 18:30',
  },
  {
    id: 'TOUR-LOL-02',
    gameId: 'lol',
    name: 'LoL Summoner’s Rift Clash #8',
    game: 'League of Legends',
    format: 'Vòng bảng + Playoffs',
    entryFee: 0,
    prizePool: 6000000,
    maxTeams: 8,
    registeredCount: 8,
    squadRule: '5 thành viên chính thức (tối đa 7 người/đội)',
    description:
      'Giải đấu cộng đồng cuối tuần chia 2 bảng đấu vòng tròn, chọn Top 4 vào Playoffs Bo3.',
    rulesSummary: GAME_CATALOG.lol.officialRules,
    status: 'completed',
    createdAt: '29/11/2026 14:00',
  },
  {
    id: 'TOUR-DF-01',
    gameId: 'delta_force',
    name: 'Delta Force Operations Cup — Bảng A & B',
    game: 'Delta Force',
    format: 'Vòng bảng A/B (9 Rounds)',
    entryFee: 150000,
    prizePool: 12000000,
    maxTeams: 12,
    registeredCount: 9,
    squadRule: '3 người/team (đăng ký tối đa 4 người/team)',
    description:
      '12 team chia vòng bảng A, B thi đấu 9 round tính điểm Elimination, Economy (2M tài sản = 1 điểm) & giải mã MandelBrick.',
    rulesSummary: GAME_CATALOG.delta_force.officialRules,
    status: 'registration_open',
    createdAt: '08/12/2026 19:00',
  },
  {
    id: 'TOUR-DF-02',
    gameId: 'delta_force',
    name: 'Delta Force Extraction Invitational #2',
    game: 'Delta Force',
    format: 'Vòng bảng A/B (9 Rounds)',
    entryFee: 200000,
    prizePool: 18000000,
    maxTeams: 12,
    registeredCount: 12,
    squadRule: '3 người/team (đăng ký tối đa 4 người/team)',
    description:
      'Giải đấu 12 đội (3 người/đội, tối đa 4 người đăng ký) tranh tài 9 round theo chuẩn luật MandelBrick Match Point 40 điểm.',
    rulesSummary: GAME_CATALOG.delta_force.officialRules,
    status: 'in_progress',
    createdAt: '03/12/2026 20:00',
  },
];

export const INITIAL_TOURNAMENT: TournamentConfig = INITIAL_TOURNAMENTS[0];

export const INITIAL_TEAMS: Team[] = [
  {
    id: 'team-1',
    name: 'Cyber Phoenix',
    tag: 'CPX',
    captainName: 'Hoàng Minh (Kuro)',
    feePaid: true,
    paymentMethod: 'VietQR • BTC đã xác nhận',
    status: 'approved',
    seed: 1,
    points: 3,
    wins: 1,
    losses: 0,
    members: [
      {
        id: 'p-101',
        ign: 'CPX Kuro#VN1',
        role: 'Đội chính',
        registeredRank: 'Ascendant II',
        trackerRank: 'Ascendant II',
        winRate: '54.2%',
        integrityScore: 98,
      },
      {
        id: 'p-102',
        ign: 'CPX Vex#VN1',
        role: 'Đội chính',
        registeredRank: 'Diamond III',
        trackerRank: 'Diamond III',
        winRate: '51.8%',
        integrityScore: 96,
      },
    ],
  },
  {
    id: 'team-2',
    name: 'Saigon Phantoms',
    tag: 'SGP',
    captainName: 'Trần Quốc Bảo',
    feePaid: true,
    paymentMethod: 'MoMo • BTC đã xác nhận',
    status: 'approved',
    seed: 2,
    points: 0,
    wins: 0,
    losses: 0,
    members: [
      {
        id: 'p-201',
        ign: 'SGP Bao#SGN',
        role: 'Đội chính',
        registeredRank: 'Diamond II',
        trackerRank: 'Diamond II',
        winRate: '52.0%',
        integrityScore: 95,
      },
      {
        id: 'p-202',
        ign: 'SGP Shadow#99',
        role: 'Đội chính',
        registeredRank: 'Platinum III',
        trackerRank: 'Immortal III (Bất thường)',
        winRate: '83.5%',
        integrityScore: 61,
      },
    ],
  },
  {
    id: 'team-3',
    name: 'Hanoi Valkyries',
    tag: 'HNV',
    captainName: 'Lê Thảo Vy',
    feePaid: true,
    paymentMethod: 'VNPay • BTC đã xác nhận',
    status: 'approved',
    seed: 3,
    points: 3,
    wins: 1,
    losses: 0,
    members: [
      {
        id: 'p-301',
        ign: 'HNV Vy#HNO',
        role: 'Đội chính',
        registeredRank: 'Ascendant I',
        trackerRank: 'Ascendant I',
        winRate: '55.1%',
        integrityScore: 99,
      },
      {
        id: 'p-302',
        ign: 'HNV Kai#HNO',
        role: 'Đội chính',
        registeredRank: 'Diamond I',
        trackerRank: 'Diamond I',
        winRate: '50.4%',
        integrityScore: 97,
      },
    ],
  },
  {
    id: 'team-4',
    name: 'Da Nang Dragons',
    tag: 'DND',
    captainName: 'Phạm Gia Huy',
    feePaid: true,
    paymentMethod: 'VietQR • Đã thanh toán (Chờ duyệt)',
    status: 'pending',
    seed: 4,
    points: 0,
    wins: 0,
    losses: 0,
    members: [
      {
        id: 'p-401',
        ign: 'DND Huy#DN1',
        role: 'Đội chính',
        registeredRank: 'Diamond II',
        trackerRank: 'Diamond II',
        winRate: '53.0%',
        integrityScore: 97,
      },
    ],
  },
];

export const INITIAL_MATCHES: Match[] = [
  {
    id: 'M-SF1',
    round: 'Bán kết 1',
    teamAId: 'team-1',
    teamBId: 'team-2',
    scoreA: 13,
    scoreB: 11,
    lobbyId: 'AEGIS-SF1-8842',
    lobbyPass: 'VALO2026',
    scheduledTime: '19:00 • 03/12/2026',
    status: 'evidence_submitted',
    winnerId: null,
    evidence: {
      matchId: 'M-SF1',
      submittedBy: 'Hoàng Minh (Kuro)',
      fileName: 'M-SF1_scoreboard_endgame.png',
      fileType: 'screenshot',
      scenario: 'violation',
      submittedAt: '19:42:15',
      ocrResult: {
        extractedScoreA: 13,
        extractedScoreB: 11,
        duration: '38:14',
        mvpPlayer: 'SGP Shadow#99',
        mvpKda: '38/7/4 (Bất thường)',
        confidence: 99.2,
        imageHash: 'sha256:9f84c2...e10a',
        processingTimeSec: 6.4,
      },
      trackerCheck: {
        matched: false,
        anomalyDetected: true,
        flaggedPlayer: 'SGP Shadow#99',
        reason:
          'Phát hiện sai lệch nghiêm trọng: Rank đăng ký Platinum III nhưng Tracker in-game là Immortal III (Winrate 83.5%, nghi vấn thi đấu hộ/smurf).',
        aiRecommendation: 'DISQUALIFY',
      },
    },
  },
  {
    id: 'M-SF2',
    round: 'Bán kết 2',
    teamAId: 'team-3',
    teamBId: 'team-4',
    scoreA: 0,
    scoreB: 0,
    lobbyId: 'AEGIS-SF2-9104',
    lobbyPass: 'AEGIS99',
    scheduledTime: '20:00 • 03/12/2026',
    status: 'live',
    winnerId: null,
  },
  {
    id: 'M-FIN',
    round: 'Chung kết',
    teamAId: 'team-1',
    teamBId: 'team-3',
    scoreA: 0,
    scoreB: 0,
    lobbyId: 'AEGIS-FIN-0001',
    lobbyPass: 'FINAL26',
    scheduledTime: '21:30 • 03/12/2026',
    status: 'scheduled',
    winnerId: null,
  },
];

export const INITIAL_DISPUTES: DisputeTicket[] = [
  {
    id: 'APPEAL-101',
    matchId: 'M-SF1',
    teamId: 'team-2',
    teamName: 'Saigon Phantoms',
    reason:
      'Tài khoản SGP Shadow#99 đã đổi máy thi đấu hợp lệ trước giờ G tại CyberCore Gaming, đề nghị xem xét lại cảnh báo bất thường.',
    extraEvidence: 'Video góc máy thi đấu + Hóa đơn phòng máy xác thực IP.',
    submittedAt: '19:50:10',
    aiPreliminaryReport: '',
    aiSuggestedVerdict: 'UPHOLD_PENALTY',
    status: 'submitted',
  },
];

export const ROLE_META = {
  organizer: {
    label: 'Ban Tổ chức / Trọng tài',
    short: 'Ban Tổ chức',
    badgeClass: 'bg-amber-500/15 text-amber-300 border-amber-500/30',
    description: 'Khởi tạo giải, duyệt đội & lệ phí, xác nhận đề xuất Disqualify, ra phán quyết khiếu nại & giải ngân.',
  },
  captain: {
    label: 'Đội trưởng / Tuyển thủ',
    short: 'Đội trưởng',
    badgeClass: 'bg-cyan-500/15 text-cyan-300 border-cyan-500/30',
    description: 'Đăng ký đội hình, đóng lệ phí, nhận thông tin phòng, nộp ảnh/replay minh chứng & gửi khiếu nại.',
  },
  ai_referee: {
    label: 'Trợ lý Trọng tài AI',
    short: 'Trọng tài AI',
    badgeClass: 'bg-violet-500/15 text-violet-300 border-violet-500/30',
    description: 'Tự động OCR bảng điểm, đối soát Tracker in-game, đề xuất Disqualify & thẩm định sơ bộ khiếu nại.',
  },
  viewer: {
    label: 'Khán giả / Cộng đồng',
    short: 'Khán giả',
    badgeClass: 'bg-emerald-500/15 text-emerald-300 border-emerald-500/30',
    description: 'Theo dõi sơ đồ nhánh đấu, bảng xếp hạng real-time & giao diện Broadcast Overlay.',
  },
} as const;

export function formatVND(amount: number): string {
  return new Intl.NumberFormat('vi-VN', {
    style: 'currency',
    currency: 'VND',
    maximumFractionDigits: 0,
  }).format(amount);
}
