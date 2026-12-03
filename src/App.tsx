import { useState } from 'react';
import { Navbar } from './components/Navbar';
import { HeroSection } from './components/HeroSection';
import { TournamentListGrid } from './components/TournamentListGrid';
import { CoreFeaturesGrid } from './components/CoreFeaturesGrid';
import { Footer } from './components/Footer';
import { AuthView } from './components/AuthView';
import { TournamentsPage } from './pages/TournamentsPage';
import { AiRefereePage } from './pages/AiRefereePage';
import { DisputesPage } from './pages/DisputesPage';
import { PrizesPage } from './pages/PrizesPage';
import {
  INITIAL_DISPUTES,
  INITIAL_TOURNAMENTS,
  ROLE_META,
} from './data/mockData';
import {
  INITIAL_MATCHES_BY_TOURNAMENT,
  INITIAL_TEAMS_BY_TOURNAMENT,
} from './data/tournamentDatasets';
import type {
  ActorRole,
  DisputeTicket,
  Match,
  PayoutRecord,
  Team,
  TournamentConfig,
} from './types/tournament';
import {
  type AuthUser,
  type PageKey,
  getAllowedPagesForRole,
  loadStoredUser,
  saveStoredUser,
} from './utils/auth';

export function App() {
  const [currentUser, setCurrentUser] = useState<AuthUser | null>(() => loadStoredUser());
  const [authScreen, setAuthScreen] = useState<'none' | 'login' | 'register'>('none');
  const [activePage, setActivePage] = useState<PageKey>('home');

  const [tournaments, setTournaments] = useState<TournamentConfig[]>(INITIAL_TOURNAMENTS);
  const [selectedTournamentId, setSelectedTournamentId] = useState<string>(
    INITIAL_TOURNAMENTS[0].id
  );
  const [openedTournamentId, setOpenedTournamentId] = useState<string | null>(null);
  const tournament =
    tournaments.find((t) => t.id === selectedTournamentId) ?? tournaments[0];
  const openedTournament =
    tournaments.find((t) => t.id === openedTournamentId) ?? null;
  const setTournament = (
    updater: TournamentConfig | ((prev: TournamentConfig) => TournamentConfig)
  ) => {
    setTournaments((prev) =>
      prev.map((t) => {
        if (t.id !== tournament.id) return t;
        return typeof updater === 'function' ? updater(t) : updater;
      })
    );
  };
  const [teamsByTournament, setTeamsByTournament] = useState<Record<string, Team[]>>(
    INITIAL_TEAMS_BY_TOURNAMENT
  );
  const [matchesByTournament, setMatchesByTournament] = useState<Record<string, Match[]>>(
    INITIAL_MATCHES_BY_TOURNAMENT
  );
  const teams = teamsByTournament[tournament.id] ?? [];
  const matches = matchesByTournament[tournament.id] ?? [];
  const setTeams = (updater: Team[] | ((prev: Team[]) => Team[])) => {
    setTeamsByTournament((prev) => ({
      ...prev,
      [tournament.id]:
        typeof updater === 'function' ? updater(prev[tournament.id] ?? []) : updater,
    }));
  };
  const setMatches = (updater: Match[] | ((prev: Match[]) => Match[])) => {
    setMatchesByTournament((prev) => ({
      ...prev,
      [tournament.id]:
        typeof updater === 'function' ? updater(prev[tournament.id] ?? []) : updater,
    }));
  };
  const [disputes, setDisputes] = useState<DisputeTicket[]>(INITIAL_DISPUTES);
  const [payouts, setPayouts] = useState<PayoutRecord[]>([]);
  const [toast, setToast] = useState<string | null>(null);

  const activeRole: ActorRole = currentUser?.role ?? 'viewer';
  const allowedPages = getAllowedPagesForRole(activeRole, currentUser !== null);
  const currentPage: PageKey = allowedPages.includes(activePage) ? activePage : 'home';

  const notify = (msg: string) => {
    setToast(msg);
    setTimeout(() => {
      setToast((curr) => (curr === msg ? null : curr));
    }, 4000);
  };

  const handleAuthSuccess = (user: AuthUser, keepLoggedIn: boolean) => {
    setCurrentUser(user);
    saveStoredUser(user, keepLoggedIn);
    setAuthScreen('none');
    setActivePage('home');
    notify(`Đăng nhập thành công (${ROLE_META[user.role].label})!`);
  };

  const handleLogout = () => {
    setCurrentUser(null);
    saveStoredUser(null);
    setActivePage('home');
    notify('Đã đăng xuất khỏi hệ thống.');
  };

  const handleCreateTournament = (
    cfg: Omit<TournamentConfig, 'id' | 'createdAt' | 'status'>
  ) => {
    const newTour: TournamentConfig = {
      ...cfg,
      id: `TOUR-${Date.now().toString().slice(-4)}`,
      status: 'registration_open',
      createdAt: new Date().toLocaleDateString('vi-VN'),
    };
    setTournaments((prev) => [newTour, ...prev]);
    setTeamsByTournament((prev) => ({ ...prev, [newTour.id]: [] }));
    setMatchesByTournament((prev) => ({ ...prev, [newTour.id]: [] }));
    setSelectedTournamentId(newTour.id);
    setOpenedTournamentId(newTour.id);
    notify(`Đã tạo giải đấu mới: ${newTour.name}`);
  };

  const handleRegisterTeam = (
    teamName: string,
    tag: string,
    captainName: string,
    ign: string,
    rank: string
  ) => {
    if (teams.length >= tournament.maxTeams) return;
    const newTeam: Team = {
      id: `team-${teams.length + 1}`,
      name: teamName.trim() || `Team ${teams.length + 1}`,
      tag: (tag.trim() || `T${teams.length + 1}`).toUpperCase().slice(0, 4),
      captainName: captainName.trim() || 'Đội trưởng mới',
      feePaid: true,
      paymentMethod: 'VietQR • Đã thanh toán (Chờ duyệt)',
      status: 'pending',
      points: 0,
      wins: 0,
      losses: 0,
      members: [
        {
          id: `p-${Date.now()}`,
          ign: ign.trim() || 'Player#VN1',
          role: 'Đội chính',
          registeredRank: rank.trim() || 'Diamond II',
          trackerRank: rank.trim() || 'Diamond II',
          winRate: '53.0%',
          integrityScore: 97,
        },
      ],
    };
    setTeams((prev) => [...prev, newTeam]);
    notify(`Đội [${newTeam.tag}] ${newTeam.name} đã nộp hồ sơ & thanh toán lệ phí.`);
  };

  const handleApproveTeam = (teamId: string) => {
    setTeams((prev) =>
      prev.map((t) =>
        t.id === teamId
          ? {
              ...t,
              status: 'approved',
              paymentMethod: 'VietQR • BTC đã xác nhận',
              seed: prev.filter((x) => x.status === 'approved').length + 1,
            }
          : t
      )
    );
    notify('Đã duyệt điều kiện tham gia và xác nhận lệ phí cho đội.');
  };

  const handleGenerateBracket = () => {
    const approved = teams.filter((t) => t.status === 'approved');
    if (approved.length < 4) return;
    const shuffled = [...approved].sort(() => Math.random() - 0.5);

    setMatches((prev) =>
      prev.map((m) => {
        if (m.id === 'M-SF1') {
          return { ...m, teamAId: shuffled[0].id, teamBId: shuffled[1].id, status: 'scheduled' };
        }
        if (m.id === 'M-SF2') {
          return { ...m, teamAId: shuffled[2].id, teamBId: shuffled[3].id, status: 'scheduled' };
        }
        return m;
      })
    );
    setTournament((prev) => ({ ...prev, status: 'bracket_generated' }));
    notify('Đã bốc thăm ngẫu nhiên và khởi tạo Sơ đồ nhánh đấu!');
  };

  const handleStartMatch = (matchId: string) => {
    setMatches((prev) =>
      prev.map((m) => (m.id === matchId ? { ...m, status: 'live' } : m))
    );
    setTournament((prev) => ({ ...prev, status: 'in_progress' }));
    notify(`Trận ${matchId} đã chuyển sang trạng thái LIVE.`);
  };

  const handleSubmitEvidence = (
    matchId: string,
    fileType: 'screenshot' | 'replay',
    scenario: 'valid' | 'violation'
  ) => {
    const match = matches.find((m) => m.id === matchId);
    if (!match) return;
    const teamA = teams.find((t) => t.id === match.teamAId);
    const teamB = teams.find((t) => t.id === match.teamBId);

    const evidence = {
      matchId,
      submittedBy: teamA?.captainName ?? 'Đội trưởng',
      fileName:
        fileType === 'screenshot'
          ? `${matchId}_scoreboard_endgame.png`
          : `${matchId}_match_replay.rofl`,
      fileType,
      scenario,
      submittedAt: new Date().toLocaleTimeString('vi-VN'),
      ocrResult: {
        extractedScoreA: 13,
        extractedScoreB: scenario === 'valid' ? 9 : 11,
        duration: '38:14',
        mvpPlayer: scenario === 'valid' ? (teamA?.members[0]?.ign ?? 'MVP#VN1') : 'SGP Shadow#99',
        mvpKda: scenario === 'valid' ? '24/12/6' : '38/7/4 (Bất thường)',
        confidence: 99.2,
        imageHash: 'sha256:9f84c2...e10a',
        processingTimeSec: 6.4,
      },
      trackerCheck:
        scenario === 'valid'
          ? {
              matched: true,
              anomalyDetected: false,
              reason: `Lịch sử đấu & rank của ${teamA?.name ?? 'Đội A'} và ${teamB?.name ?? 'Đội B'} khớp 100% với danh sách đăng ký.`,
              aiRecommendation: 'AUTO_APPROVE' as const,
            }
          : {
              matched: false,
              anomalyDetected: true,
              flaggedPlayer: 'SGP Shadow#99',
              reason:
                'Phát hiện sai lệch: Rank đăng ký Platinum III nhưng Tracker in-game là Immortal III (Winrate 83.5%).',
              aiRecommendation: 'DISQUALIFY' as const,
            },
    };

    setMatches((prev) =>
      prev.map((m) =>
        m.id === matchId ? { ...m, status: 'evidence_submitted', evidence } : m
      )
    );
    notify(`Đã nộp minh chứng ${evidence.fileName}.`);
  };

  const handleRunAiVerification = (matchId: string) => {
    const match = matches.find((m) => m.id === matchId);
    if (!match || !match.evidence) return;

    if (!match.evidence.trackerCheck.anomalyDetected) {
      const winnerId = match.teamAId;
      const loserId = match.teamBId;
      const scoreA = match.evidence.ocrResult.extractedScoreA;
      const scoreB = match.evidence.ocrResult.extractedScoreB;

      setMatches((prev) =>
        prev.map((m) => {
          if (m.id === matchId) {
            return { ...m, status: 'completed', scoreA, scoreB, winnerId };
          }
          if (m.id === 'M-FIN') {
            return matchId === 'M-SF1'
              ? { ...m, teamAId: winnerId }
              : { ...m, teamBId: winnerId };
          }
          return m;
        })
      );

      setTeams((prev) =>
        prev.map((t) => {
          if (t.id === winnerId) return { ...t, wins: t.wins + 1, points: t.points + 3 };
          if (t.id === loserId) return { ...t, losses: t.losses + 1 };
          return t;
        })
      );

      notify('AI Referee: Dữ liệu hợp lệ! Đã tự động cập nhật nhánh đấu.');
    } else {
      setMatches((prev) =>
        prev.map((m) =>
          m.id === matchId ? { ...m, status: 'flagged_violation' } : m
        )
      );
      notify('AI Referee đã xuất đề xuất Disqualify — Chờ Trọng tài con người Confirm!');
    }
  };

  const handleConfirmDisqualify = (matchId: string) => {
    const match = matches.find((m) => m.id === matchId);
    if (!match) return;
    const dqTeamId = match.teamBId;
    const winnerId = match.teamAId;

    setMatches((prev) =>
      prev.map((m) => {
        if (m.id === matchId) {
          return {
            ...m,
            status: 'disqualified',
            disqualifiedTeamId: dqTeamId,
            winnerId,
            scoreA: 13,
            scoreB: 0,
          };
        }
        if (m.id === 'M-FIN') {
          return matchId === 'M-SF1'
            ? { ...m, teamAId: winnerId }
            : { ...m, teamBId: winnerId };
        }
        return m;
      })
    );

    setTeams((prev) =>
      prev.map((t) => {
        if (t.id === dqTeamId) return { ...t, status: 'disqualified', losses: t.losses + 1 };
        if (t.id === winnerId) return { ...t, wins: t.wins + 1, points: t.points + 3 };
        return t;
      })
    );
    notify('Đã xác nhận và thực thi quyết định Disqualify.');
  };

  const handleSubmitDispute = (
    matchId: string,
    teamId: string,
    reason: string,
    extraEvidence: string
  ) => {
    const team = teams.find((t) => t.id === teamId);
    const ticket: DisputeTicket = {
      id: `APPEAL-${disputes.length + 101}`,
      matchId,
      teamId,
      teamName: team?.name ?? 'Đội khiếu nại',
      reason,
      extraEvidence,
      submittedAt: new Date().toLocaleTimeString('vi-VN'),
      aiPreliminaryReport: '',
      aiSuggestedVerdict: 'UPHOLD_PENALTY',
      status: 'submitted',
    };
    setDisputes((prev) => [ticket, ...prev]);
    notify(`Đã tiếp nhận hồ sơ khiếu nại ${ticket.id}.`);
  };

  const handleRunAiDisputeAnalysis = (ticketId: string) => {
    setDisputes((prev) =>
      prev.map((d) =>
        d.id === ticketId
          ? {
              ...d,
              status: 'ai_analyzed',
              aiPreliminaryReport:
                'AI đã đối chiếu log IP, Hardware ID và lịch sử 20 trận gần nhất trên Tracker: tài khoản có bước nhảy MMR bất thường (Winrate 83.5%). Khuyến nghị giữ nguyên quyết định xử phạt.',
            }
          : d
      )
    );
    notify(`Trợ lý AI đã hoàn tất thẩm định sơ bộ cho ${ticketId}.`);
  };

  const handleResolveDispute = (
    ticketId: string,
    verdict: 'resolved_upheld' | 'resolved_overturned',
    note: string
  ) => {
    setDisputes((prev) =>
      prev.map((d) =>
        d.id === ticketId ? { ...d, status: verdict, finalVerdictNote: note } : d
      )
    );
    notify(`Đã ban hành phán quyết cuối cùng cho ${ticketId}.`);
  };

  const handleCompleteFinals = () => {
    const validTeams = teams.filter((t) => t.status !== 'disqualified');
    const champ = validTeams[0] ?? teams[0];
    const runnerUp = validTeams[1] ?? teams[1];
    const third = validTeams[2] ?? teams[2];

    setMatches((prev) =>
      prev.map((m) =>
        m.id === 'M-FIN'
          ? {
              ...m,
              teamAId: m.teamAId ?? champ?.id ?? null,
              teamBId: m.teamBId ?? runnerUp?.id ?? null,
              scoreA: 13,
              scoreB: 10,
              status: 'completed',
              winnerId: m.teamAId ?? champ?.id ?? null,
            }
          : m
      )
    );

    setTournament((prev) => ({ ...prev, status: 'completed' }));

    const pool = tournament.prizePool;
    setPayouts([
      {
        rank: 1,
        label: 'HẠNG 1 • VÔ ĐỊCH',
        teamId: champ?.id ?? null,
        teamName: champ?.name ?? 'Cyber Phoenix',
        sharePercent: 60,
        amount: Math.round(pool * 0.6),
        status: 'calculated',
      },
      {
        rank: 2,
        label: 'HẠNG 2 • Á QUÂN',
        teamId: runnerUp?.id ?? null,
        teamName: runnerUp?.name ?? 'Hanoi Valkyries',
        sharePercent: 25,
        amount: Math.round(pool * 0.25),
        status: 'calculated',
      },
      {
        rank: 3,
        label: 'HẠNG 3 • ĐỒNG HẠNG',
        teamId: third?.id ?? null,
        teamName: third?.name ?? 'Đội Hạng 3',
        sharePercent: 15,
        amount: Math.round(pool * 0.15),
        status: 'calculated',
      },
    ]);
    notify('Trận Chung kết kết thúc! Đã tổng hợp bảng xếp hạng và mức thưởng.');
  };

  const handleConfirmPayouts = () => {
    setPayouts((prev) =>
      prev.map((p, idx) => ({
        ...p,
        status: 'paid',
        txId: `AEGIS-PAY-2026-00${idx + 1}`,
      }))
    );
    notify('Đã xác nhận giải ngân! Tiền thưởng đã chuyển tới các đội đoạt giải.');
  };

  if (authScreen !== 'none') {
    return (
      <AuthView
        initialMode={authScreen}
        onAuthSuccess={handleAuthSuccess}
        onBackHome={() => setAuthScreen('none')}
      />
    );
  }

  return (
    <div id="top" className="flex min-h-screen flex-col bg-[#07090f] text-slate-100">
      <Navbar
        currentUser={currentUser}
        activeRole={activeRole}
        activePage={currentPage}
        onSelectPage={(page) => {
          setActivePage(page);
          if (page === 'tournaments') {
            setOpenedTournamentId(null);
          }
        }}
        onOpenAuth={(mode) => setAuthScreen(mode)}
        onLogout={handleLogout}
      />

      {toast && (
        <div className="fixed bottom-5 right-5 z-50 max-w-sm rounded-xl border border-cyan-500/40 bg-slate-900/95 px-4 py-3 text-xs font-medium text-cyan-200 shadow-2xl backdrop-blur">
          {toast}
        </div>
      )}

      <main className="flex-1">
        {currentPage === 'home' && (
          <>
            <HeroSection
              tournament={tournament}
              activeRole={activeRole}
              isAuthenticated={currentUser !== null}
              approvedTeamsCount={teams.filter((t) => t.status === 'approved').length}
              onNavigate={setActivePage}
              onOpenAuth={(mode) => setAuthScreen(mode)}
            />
            <TournamentListGrid
              tournaments={tournaments}
              selectedTournamentId={null}
              onSelectTournament={(id) => {
                setSelectedTournamentId(id);
                setOpenedTournamentId(id);
                setActivePage('tournaments');
              }}
              onRegisterClick={(id) => {
                setSelectedTournamentId(id);
                setOpenedTournamentId(id);
                if (!currentUser) {
                  setAuthScreen('register');
                  return;
                }
                setActivePage('tournaments');
              }}
            />
            <CoreFeaturesGrid />
          </>
        )}

        {currentPage === 'tournaments' && (
          <TournamentsPage
            activeRole={activeRole}
            isAuthenticated={currentUser !== null}
            tournaments={tournaments}
            selectedTournament={openedTournament}
            teams={teams}
            matches={matches}
            onSelectTournament={(id) => {
              setOpenedTournamentId(id);
              if (id) setSelectedTournamentId(id);
            }}
            onCreateTournament={handleCreateTournament}
            onRegisterTeam={handleRegisterTeam}
            onApproveTeam={handleApproveTeam}
            onGenerateBracket={handleGenerateBracket}
            onStartMatch={handleStartMatch}
            onSubmitEvidence={handleSubmitEvidence}
            onOpenAuth={(mode) => setAuthScreen(mode)}
          />
        )}

        {currentPage === 'ai-referee' && (
          <AiRefereePage
            activeRole={activeRole}
            teams={teams}
            matches={matches}
            disputes={disputes}
            onRunAiVerification={handleRunAiVerification}
            onConfirmDisqualify={handleConfirmDisqualify}
          />
        )}

        {currentPage === 'disputes' && (
          <DisputesPage
            activeRole={activeRole}
            teams={teams}
            disputes={disputes}
            onSubmitDispute={handleSubmitDispute}
            onRunAiDisputeAnalysis={handleRunAiDisputeAnalysis}
            onResolveDispute={handleResolveDispute}
          />
        )}

        {currentPage === 'prizes' && (
          <PrizesPage
            activeRole={activeRole}
            tournament={tournament}
            matches={matches}
            payouts={payouts}
            onCompleteFinals={handleCompleteFinals}
            onConfirmPayouts={handleConfirmPayouts}
          />
        )}
      </main>

      <Footer />
    </div>
  );
}

export default App;
