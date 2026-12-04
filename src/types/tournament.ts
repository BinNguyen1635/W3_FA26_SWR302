export type ActorRole = 'organizer' | 'captain' | 'viewer' | 'ai_referee';

export type GameDiscipline = 'valorant' | 'lol' | 'delta_force';

export type TournamentFormat =
  | 'Swiss Round'
  | 'Vòng loại'
  | 'Cycle (Top 4)'
  | 'Vòng bảng + Playoffs'
  | 'Vòng bảng A/B (9 Rounds)'
  | 'Vòng tròn (4 Teams)'
  | 'Single Elimination';

export interface PlayerMember {
  id: string;
  ign: string;
  role: 'Đội chính' | 'Dự bị' | 'HLV';
  registeredRank: string;
  trackerRank: string;
  trackerUrl?: string;
  winRate: string;
  integrityScore: number;
}

export interface Team {
  id: string;
  name: string;
  tag: string;
  captainName: string;
  feePaid: boolean;
  paymentMethod: string;
  status: 'pending' | 'approved' | 'disqualified';
  seed?: number;
  group?: 'A' | 'B' | 'C' | 'D';
  points: number;
  wins: number;
  losses: number;
  kills?: number;
  mandelBricks?: number;
  roundDiff?: string;
  members: PlayerMember[];
}

export interface TournamentConfig {
  id: string;
  gameId: GameDiscipline;
  name: string;
  game: string;
  format: TournamentFormat;
  entryFee: number;
  prizePool: number;
  maxTeams: number;
  registeredCount?: number;
  squadRule?: string;
  description?: string;
  rulesSummary?: string[];
  status: 'draft' | 'registration_open' | 'bracket_generated' | 'in_progress' | 'completed';
  createdAt: string;
}

export interface OcrResult {
  extractedScoreA: number;
  extractedScoreB: number;
  duration: string;
  mvpPlayer: string;
  mvpKda: string;
  confidence: number;
  imageHash: string;
  processingTimeSec: number;
}

export interface TrackerCheckResult {
  matched: boolean;
  anomalyDetected: boolean;
  flaggedPlayer?: string;
  reason?: string;
  aiRecommendation: 'AUTO_APPROVE' | 'DISQUALIFY';
}

export interface EvidenceSubmission {
  matchId: string;
  submittedBy: string;
  fileName: string;
  fileType: 'screenshot' | 'replay';
  scenario: 'valid' | 'violation';
  submittedAt: string;
  ocrResult: OcrResult;
  trackerCheck: TrackerCheckResult;
}

export interface MatchRoundScore {
  roundLabel: string;
  scoreLabel: string;
  winnerOrLeader?: string;
  detail?: string;
}

export interface MatchStats {
  mapOrMode: string;
  formatLabel: string;
  duration?: string;
  mvpPlayer?: string;
  highlightStat?: string;
}

export interface LobbyRoundStanding {
  teamId: string;
  roundPoints: number;
  totalPoints: number;
}

export interface Match {
  id: string;
  round: string;
  teamAId: string | null;
  teamBId: string | null;
  participantIds?: string[];
  lobbyStandings?: LobbyRoundStanding[];
  scoreA: number;
  scoreB: number;
  lobbyId: string;
  lobbyPass: string;
  scheduledTime: string;
  status:
    | 'scheduled'
    | 'live'
    | 'evidence_submitted'
    | 'ai_verified'
    | 'flagged_violation'
    | 'disqualified'
    | 'completed';
  winnerId: string | null;
  disqualifiedTeamId?: string | null;
  evidence?: EvidenceSubmission;
  liveStreamUrl?: string;
  matchStats?: MatchStats;
  roundScores?: MatchRoundScore[];
}

export interface DisputeTicket {
  id: string;
  matchId: string;
  teamId: string;
  teamName: string;
  reason: string;
  extraEvidence: string;
  submittedAt: string;
  aiPreliminaryReport: string;
  aiSuggestedVerdict: 'UPHOLD_PENALTY' | 'OVERTURN_AND_REPLAY';
  status: 'submitted' | 'ai_analyzed' | 'resolved_upheld' | 'resolved_overturned';
  finalVerdictNote?: string;
}

export interface PayoutRecord {
  rank: number;
  label: string;
  teamId: string | null;
  teamName: string;
  sharePercent: number;
  amount: number;
  status: 'calculated' | 'approved' | 'paid';
  txId?: string;
}
