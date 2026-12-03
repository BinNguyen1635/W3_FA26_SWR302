import { useState } from 'react';
import {
  ArrowLeft,
  Award,
  CheckCircle2,
  CreditCard,
  GitBranch,
  ImageUp,
  KeyRound,
  LogIn,
  Play,
  Plus,
  Swords,
  Trophy,
  Users,
} from 'lucide-react';
import type {
  ActorRole,
  GameDiscipline,
  Match,
  Team,
  TournamentConfig,
  TournamentFormat,
} from '../types/tournament';
import { GAME_CATALOG, formatVND } from '../data/mockData';
import { TournamentListGrid } from '../components/TournamentListGrid';
import { TournamentStandingsView } from '../components/TournamentStandingsView';
import { TournamentBracketView } from '../components/TournamentBracketView';

interface TournamentsPageProps {
  activeRole: ActorRole;
  isAuthenticated: boolean;
  tournaments: TournamentConfig[];
  selectedTournament: TournamentConfig | null;
  teams: Team[];
  matches: Match[];
  onSelectTournament: (id: string | null) => void;
  onCreateTournament: (cfg: Omit<TournamentConfig, 'id' | 'createdAt' | 'status'>) => void;
  onRegisterTeam: (
    teamName: string,
    tag: string,
    captainName: string,
    ign: string,
    rank: string
  ) => void;
  onApproveTeam: (teamId: string) => void;
  onGenerateBracket: () => void;
  onStartMatch: (matchId: string) => void;
  onSubmitEvidence: (
    matchId: string,
    fileType: 'screenshot' | 'replay',
    scenario: 'valid' | 'violation'
  ) => void;
  onOpenAuth: (mode: 'login' | 'register') => void;
}

export function TournamentsPage({
  activeRole,
  isAuthenticated,
  tournaments,
  selectedTournament,
  teams,
  matches,
  onSelectTournament,
  onCreateTournament,
  onRegisterTeam,
  onApproveTeam,
  onGenerateBracket,
  onStartMatch,
  onSubmitEvidence,
  onOpenAuth,
}: TournamentsPageProps) {
  const [detailTab, setDetailTab] = useState<'matches' | 'teams' | 'standings' | 'bracket'>('matches');
  const [showCreateForm, setShowCreateForm] = useState(false);
  const [tourGameId, setTourGameId] = useState<GameDiscipline>('valorant');
  const [tourName, setTourName] = useState('Aegis VALORANT Cycle #2');
  const [tourFormat, setTourFormat] = useState<TournamentFormat>('Cycle (Top 4)');
  const [tourPrize, setTourPrize] = useState('15000000');
  const [tourFee, setTourFee] = useState('200000');
  const [tourMaxTeams, setTourMaxTeams] = useState('16');
  const [tourDesc, setTourDesc] = useState(
    'Giải đấu cộng đồng áp dụng thể thức chuẩn của bộ môn và xác minh bằng Trọng tài AI.'
  );

  const [newTeamName, setNewTeamName] = useState('Hue Imperial');
  const [newTeamTag, setNewTeamTag] = useState('HUE');
  const [newCaptain, setNewCaptain] = useState('Nguyễn Hoàng Nam');
  const [newIgn, setNewIgn] = useState('HUE Nam#VN');
  const [newRank, setNewRank] = useState('Ascendant I');

  const [selectedMatchId, setSelectedMatchId] = useState<string>('M-SF2');
  const [fileType, setFileType] = useState<'screenshot' | 'replay'>('screenshot');
  const [scenario, setScenario] = useState<'valid' | 'violation'>('valid');

  const handleGameSelectChange = (gId: GameDiscipline) => {
    setTourGameId(gId);
    const info = GAME_CATALOG[gId];
    setTourMaxTeams(String(info.defaultMaxTeams));
    setTourFormat(info.allowedFormats[0]);
  };

  const handleMaxTeamsChange = (val: string) => {
    if (tourGameId === 'delta_force') {
      setTourMaxTeams('12');
      return;
    }
    setTourMaxTeams(val);
    if (Number(val) <= 4) {
      setTourFormat('Single Elimination');
    } else {
      setTourFormat(GAME_CATALOG[tourGameId].allowedFormats[0]);
    }
  };

  const availableFormats: TournamentFormat[] =
    tourGameId === 'delta_force'
      ? ['Vòng bảng A/B (9 Rounds)']
      : Number(tourMaxTeams) <= 4
        ? ['Single Elimination']
        : GAME_CATALOG[tourGameId].allowedFormats;

  const approvedCount = teams.filter((t) => t.status === 'approved').length;
  const sfMatches = matches.filter((m) => m.id !== 'M-FIN');
  const activeMatch = matches.find((m) => m.id === selectedMatchId) ?? sfMatches[0];
  const getTeam = (id: string | null) => teams.find((t) => t.id === id);

  const handleCreateSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!tourName.trim()) return;
    const info = GAME_CATALOG[tourGameId];
    onCreateTournament({
      gameId: tourGameId,
      name: tourName.trim(),
      game: info.name,
      format: tourFormat,
      entryFee: Number(tourFee) || 0,
      prizePool: Number(tourPrize) || 5000000,
      maxTeams: Number(tourMaxTeams) || info.defaultMaxTeams,
      registeredCount: 0,
      squadRule: info.defaultSquadRule,
      description: tourDesc.trim(),
      rulesSummary: info.officialRules,
    });
    setShowCreateForm(false);
  };

  // VIEW 1: TOURNAMENT LIST ONLY (until a tournament is clicked)
  if (!selectedTournament) {
    return (
      <div className="pb-12">
        <div className="mx-auto max-w-6xl px-4 pt-10 sm:px-6">
          <div className="flex flex-wrap items-end justify-between gap-4 border-b border-white/8 pb-5">
            <div>
              <div className="inline-flex items-center gap-2 text-xs font-semibold text-cyan-400">
                <Trophy className="h-4 w-4" />
                <span>Hệ thống Giải đấu</span>
              </div>
              <h1 className="mt-1 font-display text-2xl font-bold text-white sm:text-3xl">
                Giải đấu Hiện tại
              </h1>
              <p className="mt-1 text-sm text-slate-400">
                Chọn bộ môn và nhấn vào một giải đấu bất kỳ để xem chi tiết trận đấu, đội hình và đăng ký.
              </p>
            </div>

            {activeRole === 'organizer' && (
              <button
                type="button"
                onClick={() => setShowCreateForm((v) => !v)}
                className="inline-flex items-center gap-2 rounded-xl bg-amber-500 px-4 py-2.5 text-xs font-semibold text-slate-950 transition hover:bg-amber-400"
              >
                <Plus className="h-4 w-4" />
                {showCreateForm ? 'Đóng biểu mẫu' : 'Tạo giải đấu mới'}
              </button>
            )}
          </div>

          {activeRole === 'organizer' && showCreateForm && (
            <form
              onSubmit={handleCreateSubmit}
              className="glass-panel mt-6 rounded-2xl border border-amber-500/30 p-6"
            >
              <h2 className="font-display text-lg font-bold text-white">Tạo Giải đấu Mới</h2>
              <div className="mt-4 grid gap-4 text-xs sm:grid-cols-2 lg:grid-cols-3">
                <div>
                  <label className="mb-1.5 block text-slate-400">Bộ môn</label>
                  <select
                    value={tourGameId}
                    onChange={(e) => handleGameSelectChange(e.target.value as GameDiscipline)}
                    className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2.5 text-sm text-white outline-none focus:border-amber-500"
                  >
                    <option value="valorant">VALORANT</option>
                    <option value="lol">League of Legends (LoL)</option>
                    <option value="delta_force">Delta Force</option>
                  </select>
                </div>
                <div>
                  <label className="mb-1.5 block text-slate-400">Tên giải đấu</label>
                  <input
                    value={tourName}
                    onChange={(e) => setTourName(e.target.value)}
                    className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3.5 py-2.5 text-sm text-white outline-none focus:border-amber-500"
                  />
                </div>
                <div>
                  <label className="mb-1.5 block text-slate-400">Số đội tối đa</label>
                  {tourGameId === 'delta_force' ? (
                    <input
                      type="number"
                      value={12}
                      disabled
                      className="w-full cursor-not-allowed rounded-xl border border-slate-800 bg-slate-900 px-3.5 py-2.5 text-sm text-amber-300 outline-none"
                      title="Delta Force chỉ áp dụng thể thức 12 team"
                    />
                  ) : (
                    <select
                      value={tourMaxTeams}
                      onChange={(e) => handleMaxTeamsChange(e.target.value)}
                      className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2.5 text-sm text-white outline-none"
                    >
                      <option value="4">4 team (Chỉ Vòng loại trực tiếp)</option>
                      <option value="8">8 team (Vòng bảng + Vòng loại)</option>
                      <option value="16">16 team (Vòng bảng + Vòng loại)</option>
                    </select>
                  )}
                </div>
                <div>
                  <label className="mb-1.5 block text-slate-400">Thể thức</label>
                  <select
                    value={tourFormat}
                    onChange={(e) => setTourFormat(e.target.value as TournamentFormat)}
                    className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2.5 text-sm text-white outline-none focus:border-amber-500"
                  >
                    {availableFormats.map((fmt) => (
                      <option key={fmt} value={fmt}>
                        {fmt}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="mb-1.5 block text-slate-400">Lệ phí (VNĐ)</label>
                  <input
                    type="number"
                    value={tourFee}
                    onChange={(e) => setTourFee(e.target.value)}
                    className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3.5 py-2.5 text-sm text-white outline-none"
                  />
                </div>
                <div>
                  <label className="mb-1.5 block text-slate-400">Quỹ thưởng (VNĐ)</label>
                  <input
                    type="number"
                    value={tourPrize}
                    onChange={(e) => setTourPrize(e.target.value)}
                    className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3.5 py-2.5 text-sm text-white outline-none"
                  />
                </div>
                <div className="sm:col-span-2 lg:col-span-3">
                  <label className="mb-1.5 block text-slate-400">Mô tả giải đấu</label>
                  <input
                    value={tourDesc}
                    onChange={(e) => setTourDesc(e.target.value)}
                    className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3.5 py-2.5 text-sm text-white outline-none"
                  />
                </div>
              </div>
              <button
                type="submit"
                className="mt-4 inline-flex items-center gap-2 rounded-xl bg-amber-500 px-5 py-2.5 text-xs font-semibold text-slate-950 hover:bg-amber-400"
              >
                <CheckCircle2 className="h-4 w-4" />
                Xuất bản &amp; Mở cổng đăng ký
              </button>
            </form>
          )}
        </div>

        <TournamentListGrid
          tournaments={tournaments}
          selectedTournamentId={null}
          onSelectTournament={(id) => {
            onSelectTournament(id);
            setDetailTab('matches');
          }}
          onRegisterClick={(id) => {
            onSelectTournament(id);
            if (!isAuthenticated) {
              onOpenAuth('register');
              return;
            }
            setDetailTab('teams');
          }}
        />
      </div>
    );
  }

  // VIEW 2: SELECTED TOURNAMENT DETAIL VIEW
  const selectedGameInfo = GAME_CATALOG[selectedTournament.gameId];
  const hasStarted =
    selectedTournament.status === 'bracket_generated' ||
    selectedTournament.status === 'in_progress' ||
    selectedTournament.status === 'completed';
  const bracketReady = hasStarted;
  const activeDetailTab = !hasStarted ? 'teams' : detailTab;

  return (
    <div className="mx-auto max-w-6xl space-y-6 px-4 py-8 sm:px-6">
      {/* Back button */}
      <button
        type="button"
        onClick={() => onSelectTournament(null)}
        className="inline-flex items-center gap-2 rounded-xl border border-white/10 bg-slate-900/70 px-3.5 py-2 text-xs font-medium text-slate-300 transition hover:border-cyan-400/40 hover:text-white"
      >
        <ArrowLeft className="h-3.5 w-3.5" />
        Quay lại danh sách giải đấu
      </button>

      {/* Tournament Detail Card */}
      <div className="glass-panel rounded-2xl p-6">
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-white/8 pb-5">
          <div>
            <span className="font-mono text-xs text-cyan-400">
              {selectedTournament.game} • {selectedTournament.format}
            </span>
            <h1 className="mt-1 font-display text-2xl font-bold text-white">
              {selectedTournament.name}
            </h1>
            <p className="mt-1 text-xs text-slate-400">
              Đội hình:{' '}
              <strong className="text-slate-200">
                {selectedTournament.squadRule ?? selectedGameInfo.defaultSquadRule}
              </strong>
            </p>
          </div>
          <div className="flex flex-wrap gap-2.5 text-xs">
            <span className="rounded-xl bg-slate-950/80 px-3.5 py-2 text-slate-300">
              Quy mô: <strong className="text-white">{selectedTournament.maxTeams} team</strong>
            </span>
            <span className="rounded-xl bg-slate-950/80 px-3.5 py-2 text-slate-300">
              Lệ phí:{' '}
              <strong className="text-white">
                {selectedTournament.entryFee === 0
                  ? 'Miễn phí'
                  : formatVND(selectedTournament.entryFee)}
              </strong>
            </span>
            <span className="rounded-xl bg-slate-950/80 px-3.5 py-2 text-slate-300">
              Quỹ thưởng:{' '}
              <strong className="text-amber-300">{formatVND(selectedTournament.prizePool)}</strong>
            </span>
          </div>
        </div>

        {/* Sub-tabs inside this tournament: unstarted tournaments only show Teams & Registration */}
        <div className="mt-4 flex flex-wrap gap-2 border-b border-white/8 pb-4">
          {[
            { id: 'teams', label: 'Đội thi đấu & Đăng ký', icon: Users },
            ...(hasStarted
              ? [
                  { id: 'matches', label: 'Trận đấu & Phòng Lobby', icon: Swords },
                  ...(selectedTournament.maxTeams >= 8
                    ? [{ id: 'standings', label: 'Bảng điểm Xếp hạng', icon: Award }]
                    : []),
                  { id: 'bracket', label: 'Vòng loại & Nhánh đấu', icon: GitBranch },
                ]
              : []),
          ].map((tab) => {
            const Icon = tab.icon;
            const active = activeDetailTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setDetailTab(tab.id as typeof detailTab)}
                className={`inline-flex items-center gap-2 rounded-xl px-4 py-2 text-xs font-semibold transition ${
                  active
                    ? 'bg-cyan-500/20 text-cyan-300 ring-1 ring-cyan-500/40'
                    : 'bg-slate-900/70 text-slate-400 hover:text-white'
                }`}
              >
                <Icon className="h-3.5 w-3.5" />
                {tab.label}
              </button>
            );
          })}
        </div>

        {!hasStarted && (
          <div className="mt-4 rounded-xl border border-amber-500/25 bg-amber-500/10 px-4 py-3 text-xs text-amber-200">
            Giải đấu chưa khởi tranh (đang mở đăng ký). Bảng đấu và Bảng điểm xếp hạng sẽ chỉ được khởi tạo sau khi chốt danh sách đội và bốc thăm.
          </div>
        )}

        {/* SUB-TAB 1: LIVE MATCHES & LOBBY INSIDE TOURNAMENT */}
        {activeDetailTab === 'matches' && (
          <div className="mt-6">
            {!bracketReady ? (
              <div className="rounded-xl border border-amber-500/30 bg-amber-500/10 p-6 text-center text-sm text-amber-200">
                Giải đấu đang mở đăng ký — lịch thi đấu &amp; phòng Lobby sẽ hiển thị sau khi Ban Tổ chức bốc thăm tạo nhánh đấu.
              </div>
            ) : (
              <div className="grid gap-6 lg:grid-cols-12">
                <div className="space-y-3 lg:col-span-5">
                  <h3 className="font-display text-sm font-bold text-white">
                    Các trận đấu trong giải
                  </h3>
                  {matches.map((m) => {
                    const teamA = getTeam(m.teamAId);
                    const teamB = getTeam(m.teamBId);
                    const selected = m.id === activeMatch?.id;
                    return (
                      <button
                        key={m.id}
                        type="button"
                        onClick={() => setSelectedMatchId(m.id)}
                        className={`w-full rounded-xl border p-4 text-left transition ${
                          selected
                            ? 'border-cyan-500 bg-cyan-500/10'
                            : 'border-white/8 bg-slate-950/70 hover:border-white/15'
                        }`}
                      >
                        <div className="flex items-center justify-between text-xs">
                          <span className="font-mono font-semibold text-cyan-300">{m.round}</span>
                          <span
                            className={`rounded-full px-2 py-0.5 text-[10px] font-semibold ${
                              m.status === 'live'
                                ? 'bg-rose-500/20 text-rose-300'
                                : m.status === 'evidence_submitted'
                                  ? 'bg-cyan-500/15 text-cyan-300'
                                  : 'bg-slate-800 text-slate-300'
                            }`}
                          >
                            {m.status === 'live'
                              ? 'ĐANG DIỄN RA (LIVE)'
                              : m.status === 'evidence_submitted'
                                ? 'ĐÃ NỘP MINH CHỨNG'
                                : m.status.toUpperCase()}
                          </span>
                        </div>
                        <div className="mt-1.5 font-display text-base font-bold text-white">
                          {teamA?.name ?? 'TBD'} ({m.scoreA}) - ({m.scoreB}) {teamB?.name ?? 'TBD'}
                        </div>
                        <div className="mt-2.5 flex flex-wrap items-center gap-2 text-[11px]">
                          <span className="inline-flex items-center gap-1 rounded bg-slate-900 px-2 py-0.5 font-mono text-slate-300">
                            <KeyRound className="h-3 w-3 text-cyan-400" />
                            Lobby: {m.lobbyId}
                          </span>
                          <span className="rounded bg-slate-900 px-2 py-0.5 font-mono text-amber-300">
                            Pass: {m.lobbyPass}
                          </span>
                        </div>
                      </button>
                    );
                  })}
                </div>

                <div className="rounded-xl border border-white/8 bg-slate-950/70 p-5 lg:col-span-7">
                  <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/8 pb-3">
                    <div>
                      <span className="font-mono text-xs text-cyan-400">
                        CHI TIẾT TRẬN ĐẤU • {activeMatch?.round}
                      </span>
                      <h3 className="mt-0.5 font-display text-lg font-bold text-white">
                        {getTeam(activeMatch?.teamAId ?? null)?.name ?? 'TBD'} vs{' '}
                        {getTeam(activeMatch?.teamBId ?? null)?.name ?? 'TBD'}
                      </h3>
                    </div>

                    {activeRole === 'captain' && activeMatch?.status === 'scheduled' && (
                      <button
                        type="button"
                        onClick={() => onStartMatch(activeMatch.id)}
                        className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-500/20 px-3 py-2 text-xs font-semibold text-emerald-300 ring-1 ring-emerald-500/40"
                      >
                        <Play className="h-3.5 w-3.5" />
                        Bắt đầu trận đấu
                      </button>
                    )}
                  </div>

                  {activeRole === 'captain' ? (
                    <div className="mt-4 space-y-4">
                      <div className="text-xs font-semibold text-slate-300">
                        Đội trưởng nộp minh chứng kết quả trận đấu:
                      </div>
                      <div className="grid gap-3 sm:grid-cols-2">
                        <button
                          type="button"
                          onClick={() => setFileType('screenshot')}
                          className={`rounded-xl border p-3 text-left text-xs ${
                            fileType === 'screenshot'
                              ? 'border-cyan-500 bg-cyan-500/15 text-white'
                              : 'border-white/8 bg-slate-900 text-slate-400'
                          }`}
                        >
                          <div className="font-semibold">Ảnh chụp màn hình (.png)</div>
                          <div className="mt-0.5 text-[11px] opacity-80">OCR bảng điểm</div>
                        </button>
                        <button
                          type="button"
                          onClick={() => setFileType('replay')}
                          className={`rounded-xl border p-3 text-left text-xs ${
                            fileType === 'replay'
                              ? 'border-cyan-500 bg-cyan-500/15 text-white'
                              : 'border-white/8 bg-slate-900 text-slate-400'
                          }`}
                        >
                          <div className="font-semibold">Tệp Replay (.rofl / .dem)</div>
                          <div className="mt-0.5 text-[11px] opacity-80">Xác thực chữ ký số</div>
                        </button>
                      </div>

                      <div className="grid gap-3 sm:grid-cols-2">
                        <button
                          type="button"
                          onClick={() => setScenario('valid')}
                          className={`rounded-xl border p-3 text-left text-xs ${
                            scenario === 'valid'
                              ? 'border-emerald-500 bg-emerald-500/15 text-emerald-200'
                              : 'border-white/8 bg-slate-900 text-slate-400'
                          }`}
                        >
                          <div className="font-semibold">Minh chứng Hợp lệ</div>
                          <div className="mt-0.5 text-[11px] opacity-80">Khớp Tracker 100%</div>
                        </button>
                        <button
                          type="button"
                          onClick={() => setScenario('violation')}
                          className={`rounded-xl border p-3 text-left text-xs ${
                            scenario === 'violation'
                              ? 'border-rose-500 bg-rose-500/15 text-rose-200'
                              : 'border-white/8 bg-slate-900 text-slate-400'
                          }`}
                        >
                          <div className="font-semibold">Mẫu nghi vấn Smurf/Gian lận</div>
                          <div className="mt-0.5 text-[11px] opacity-80">Lệch Rank Tracker</div>
                        </button>
                      </div>

                      <button
                        type="button"
                        onClick={() =>
                          activeMatch && onSubmitEvidence(activeMatch.id, fileType, scenario)
                        }
                        className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-cyan-500 px-4 py-2.5 text-xs font-semibold text-slate-950 hover:bg-cyan-400"
                      >
                        <ImageUp className="h-4 w-4" />
                        Nộp minh chứng cho {activeMatch?.round}
                      </button>
                    </div>
                  ) : (
                    <div className="mt-4 space-y-3 text-xs text-slate-300">
                      <div className="rounded-xl border border-white/8 bg-slate-900/70 p-4">
                        <div>
                          <strong>Thông tin phòng:</strong> Lobby{' '}
                          <code className="text-cyan-300">{activeMatch?.lobbyId}</code> • Lịch:{' '}
                          {activeMatch?.scheduledTime}
                        </div>
                        {activeMatch?.evidence ? (
                          <div className="mt-2 text-emerald-300">
                            ✓ Đã nộp minh chứng: <strong>{activeMatch.evidence.fileName}</strong>{' '}
                            (OCR: {activeMatch.evidence.ocrResult.extractedScoreA} -{' '}
                            {activeMatch.evidence.ocrResult.extractedScoreB}, độ tin cậy{' '}
                            {activeMatch.evidence.ocrResult.confidence}%)
                          </div>
                        ) : (
                          <div className="mt-2 text-slate-400">
                            Trận đấu đang diễn ra — chưa có minh chứng kết quả được tải lên.
                          </div>
                        )}
                      </div>
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>
        )}

        {/* SUB-TAB 2: TEAMS & REGISTRATION */}
        {activeDetailTab === 'teams' && (
          <div className="mt-6 space-y-6">
            {!isAuthenticated ? (
              <div className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-cyan-500/30 bg-cyan-500/10 p-4 text-xs">
                <span className="text-slate-200">
                  Đăng nhập với tài khoản Đội trưởng để đăng ký tham gia{' '}
                  <strong>{selectedTournament.name}</strong>.
                </span>
                <button
                  type="button"
                  onClick={() => onOpenAuth('login')}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-cyan-500 px-4 py-2 font-semibold text-slate-950 hover:bg-cyan-400"
                >
                  <LogIn className="h-3.5 w-3.5" />
                  Đăng nhập để đăng ký
                </button>
              </div>
            ) : (
              activeRole === 'captain' && (
                <div className="rounded-xl border border-white/8 bg-slate-950/70 p-5">
                  <h3 className="font-display text-base font-bold text-white">
                    Đăng ký Đội vào giải: {selectedTournament.name}
                  </h3>
                  <p className="mt-0.5 text-xs text-slate-400">
                    Yêu cầu đội hình:{' '}
                    {selectedTournament.squadRule ?? selectedGameInfo.defaultSquadRule}
                  </p>
                  <div className="mt-4 grid gap-3 text-xs sm:grid-cols-2 lg:grid-cols-4">
                    <div>
                      <label className="mb-1 block text-slate-400">Tên đội</label>
                      <input
                        value={newTeamName}
                        onChange={(e) => setNewTeamName(e.target.value)}
                        className="w-full rounded-xl border border-slate-700 bg-slate-900 px-3 py-2 text-white outline-none"
                      />
                    </div>
                    <div>
                      <label className="mb-1 block text-slate-400">Tag đội</label>
                      <input
                        value={newTeamTag}
                        onChange={(e) => setNewTeamTag(e.target.value)}
                        className="w-full rounded-xl border border-slate-700 bg-slate-900 px-3 py-2 text-white outline-none"
                      />
                    </div>
                    <div>
                      <label className="mb-1 block text-slate-400">Đội trưởng</label>
                      <input
                        value={newCaptain}
                        onChange={(e) => setNewCaptain(e.target.value)}
                        className="w-full rounded-xl border border-slate-700 bg-slate-900 px-3 py-2 text-white outline-none"
                      />
                    </div>
                    <div>
                      <label className="mb-1 block text-slate-400">IGN Chủ lực &amp; Rank</label>
                      <div className="flex gap-1.5">
                        <input
                          value={newIgn}
                          onChange={(e) => setNewIgn(e.target.value)}
                          className="w-2/3 rounded-xl border border-slate-700 bg-slate-900 px-2.5 py-2 text-white outline-none"
                        />
                        <input
                          value={newRank}
                          onChange={(e) => setNewRank(e.target.value)}
                          className="w-1/3 rounded-xl border border-slate-700 bg-slate-900 px-2 py-2 text-white outline-none"
                        />
                      </div>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() =>
                      onRegisterTeam(newTeamName, newTeamTag, newCaptain, newIgn, newRank)
                    }
                    className="mt-4 inline-flex items-center gap-2 rounded-xl bg-cyan-500 px-4 py-2.5 text-xs font-semibold text-slate-950 hover:bg-cyan-400"
                  >
                    <CreditCard className="h-4 w-4" />
                    Gửi hồ sơ &amp; Thanh toán lệ phí ({formatVND(selectedTournament.entryFee)})
                  </button>
                </div>
              )
            )}

            <div>
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-2">
                  <Users className="h-4.5 w-4.5 text-cyan-400" />
                  <h3 className="font-display text-base font-bold text-white">
                    Các đội đã đăng ký ({approvedCount}/{teams.length} đã duyệt)
                  </h3>
                </div>

                {activeRole === 'organizer' && (
                  <button
                    type="button"
                    disabled={approvedCount < 4}
                    onClick={onGenerateBracket}
                    className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-emerald-500 to-cyan-500 px-4 py-2 text-xs font-semibold text-slate-950 disabled:opacity-40"
                  >
                    <GitBranch className="h-4 w-4" />
                    {bracketReady ? 'Đã tạo Sơ đồ nhánh đấu' : 'Bốc thăm & Tạo Bracket'}
                  </button>
                )}
              </div>

              <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
                {teams.map((t) => (
                  <div
                    key={t.id}
                    className="flex flex-col justify-between rounded-xl border border-white/8 bg-slate-950/80 p-4"
                  >
                    <div>
                      <div className="flex items-center justify-between">
                        <span className="font-mono text-xs font-bold text-cyan-400">[{t.tag}]</span>
                        <span
                          className={`rounded-full px-2 py-0.5 text-[10px] font-semibold ${
                            t.status === 'approved'
                              ? 'bg-emerald-500/15 text-emerald-300'
                              : t.status === 'disqualified'
                                ? 'bg-rose-500/15 text-rose-300'
                                : 'bg-amber-500/15 text-amber-300'
                          }`}
                        >
                          {t.status === 'approved'
                            ? 'Đã duyệt'
                            : t.status === 'disqualified'
                              ? 'Disqualified'
                              : 'Chờ BTC duyệt'}
                        </span>
                      </div>
                      <div className="mt-1.5 font-display text-sm font-bold text-white">{t.name}</div>
                      <div className="mt-0.5 text-[11px] text-slate-400">
                        Đội trưởng: {t.captainName}
                      </div>
                      <div className="mt-1 text-[11px] text-emerald-400">{t.paymentMethod}</div>
                    </div>

                    {activeRole === 'organizer' && t.status === 'pending' && (
                      <button
                        type="button"
                        onClick={() => onApproveTeam(t.id)}
                        className="mt-3 w-full rounded-lg bg-amber-500/20 py-1.5 text-xs font-semibold text-amber-300 ring-1 ring-amber-500/40 hover:bg-amber-500/30"
                      >
                        Duyệt &amp; Xác nhận lệ phí
                      </button>
                    )}
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* SUB-TAB 3: STANDINGS (GROUP A/B, SWISS, CYCLE) */}
        {activeDetailTab === 'standings' && (
          <TournamentStandingsView
            tournament={selectedTournament}
            teams={teams}
          />
        )}

        {/* SUB-TAB 4: KNOCKOUT BRACKET & OVERLAY */}
        {activeDetailTab === 'bracket' && (
          <TournamentBracketView
            tournament={selectedTournament}
            teams={teams}
            matches={matches}
          />
        )}
      </div>
    </div>
  );
}
