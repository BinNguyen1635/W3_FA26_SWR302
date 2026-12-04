import { useState } from 'react';
import {
  ArrowLeft,
  Award,
  BarChart3,
  CheckCircle2,
  CreditCard,
  ExternalLink,
  GitBranch,
  ImageUp,
  LogIn,
  Play,
  Plus,
  Radio,
  Swords,
  Trophy,
  Users,
  X,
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
import { TeamLogo } from '../components/TeamLogo';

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
  const [activeDiscipline, setActiveDiscipline] = useState<GameDiscipline>('valorant');
  const [detailTab, setDetailTab] = useState<'overview' | 'matches' | 'teams' | 'standings' | 'bracket'>('overview');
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

  const [selectedMatchId, setSelectedMatchId] = useState<string | null>(null);
  const [selectedRosterTeam, setSelectedRosterTeam] = useState<Team | null>(null);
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
      setTourFormat('Vòng tròn (4 Teams)');
    } else {
      setTourFormat(GAME_CATALOG[tourGameId].allowedFormats[0]);
    }
  };

  const availableFormats: TournamentFormat[] =
    tourGameId === 'delta_force'
      ? ['Vòng bảng A/B (9 Rounds)']
      : Number(tourMaxTeams) <= 4
        ? ['Vòng tròn (4 Teams)', 'Single Elimination']
        : GAME_CATALOG[tourGameId].allowedFormats;

  const approvedCount = teams.filter((t) => t.status === 'approved').length;
  const activeMatch = selectedMatchId ? matches.find((m) => m.id === selectedMatchId) ?? null : null;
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
          activeGame={activeDiscipline}
          onChangeGame={(g) => {
            setActiveDiscipline(g);
            setTourGameId(g);
          }}
          onSelectTournament={(id) => {
            const target = tournaments.find((t) => t.id === id);
            if (target) setActiveDiscipline(target.gameId);
            setSelectedMatchId(null);
            onSelectTournament(id);
            setDetailTab('overview');
          }}
          onRegisterClick={(id) => {
            const target = tournaments.find((t) => t.id === id);
            if (target) setActiveDiscipline(target.gameId);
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
  const activeDetailTab =
    !hasStarted && detailTab !== 'overview' && detailTab !== 'teams' ? 'overview' : detailTab;

  const grandFinalMatch =
    matches.find(
      (m) =>
        m.round.toLowerCase().includes('chung kết') &&
        !m.round.toLowerCase().includes('nhánh')
    ) ?? matches[matches.length - 1];
  const championTeam =
    selectedTournament.status === 'completed' && grandFinalMatch?.winnerId
      ? getTeam(grandFinalMatch.winnerId) ?? null
      : null;
  const liveMatch = matches.find((m) => m.status === 'live') ?? null;
  const completedMatchesCount = matches.filter((m) => m.status === 'completed').length;
  const topTeamsPreview = [...teams]
    .sort((a, b) => b.points - a.points || b.wins - a.wins)
    .slice(0, 4);

  return (
    <div className="mx-auto max-w-6xl space-y-6 px-4 py-8 sm:px-6">
      {/* Back button */}
      <button
        type="button"
        onClick={() => {
          setActiveDiscipline(selectedTournament.gameId);
          onSelectTournament(null);
        }}
        className="inline-flex items-center gap-2 rounded-xl border border-white/10 bg-slate-900/70 px-3.5 py-2 text-xs font-medium text-slate-300 transition hover:border-cyan-400/40 hover:text-white"
      >
        <ArrowLeft className="h-3.5 w-3.5" />
        Quay lại {selectedTournament.game}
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

        {/* Champion Highlight in General Info when Tournament is Completed */}
        {championTeam && (
          <div className="mt-4 flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-amber-400/40 bg-gradient-to-r from-amber-500/15 via-slate-900/90 to-cyan-500/10 px-5 py-4 shadow-lg shadow-amber-500/10">
            <div className="flex items-center gap-3.5">
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-amber-400/20 text-amber-300 ring-1 ring-amber-400/40">
                <Trophy className="h-6 w-6" />
              </div>
              <TeamLogo team={championTeam} size="lg" />
              <div>
                <div className="font-mono text-[11px] font-bold uppercase tracking-wider text-amber-300">
                  NHÀ VÔ ĐỊCH GIẢI ĐẤU • CHAMPION
                </div>
                <div className="font-display text-lg font-extrabold text-white">
                  [{championTeam.tag}] {championTeam.name}
                </div>
                <div className="text-xs text-slate-300">
                  Đội trưởng: {championTeam.captainName}
                  {grandFinalMatch
                    ? ` • Thắng Chung kết Tổng (${grandFinalMatch.scoreA} - ${grandFinalMatch.scoreB})`
                    : ''}
                </div>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setDetailTab('bracket')}
              className="rounded-xl border border-amber-400/40 bg-amber-400/15 px-3.5 py-2 text-xs font-semibold text-amber-200 transition hover:bg-amber-400/25"
            >
              Xem kết quả Chung kết →
            </button>
          </div>
        )}

        {/* Sub-tabs inside this tournament */}
        <div className="mt-4 flex flex-wrap gap-2 border-b border-white/8 pb-4">
          {[
            { id: 'overview', label: 'Tổng quan', icon: Trophy },
            { id: 'teams', label: 'Đội tham dự', icon: Users },
            ...(hasStarted
              ? [
                  { id: 'matches', label: 'Trận đấu', icon: Swords },
                  ...(selectedTournament.format !== 'Swiss Round'
                    ? [{ id: 'standings', label: 'Bảng xếp hạng', icon: Award }]
                    : []),
                  { id: 'bracket', label: 'Nhánh đấu', icon: GitBranch },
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

        {/* SUB-TAB 0: TOURNAMENT OVERVIEW / HOME PAGE */}
        {activeDetailTab === 'overview' && (
          <div className="mt-6 space-y-6">
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              <div className="rounded-xl border border-white/8 bg-slate-950/75 p-4">
                <div className="text-[11px] text-slate-400">Trạng thái giải</div>
                <div className="mt-1 font-display text-base font-bold text-white">
                  {selectedTournament.status === 'completed'
                    ? 'Đã kết thúc'
                    : selectedTournament.status === 'in_progress'
                      ? 'Đang diễn ra'
                      : 'Đang mở đăng ký'}
                </div>
                <div className="mt-0.5 text-[11px] text-cyan-300">{selectedTournament.createdAt}</div>
              </div>
              <div className="rounded-xl border border-white/8 bg-slate-950/75 p-4">
                <div className="text-[11px] text-slate-400">Số đội tham gia</div>
                <div className="mt-1 font-display text-base font-bold text-white">
                  {approvedCount} / {selectedTournament.maxTeams} đội
                </div>
                <div className="mt-0.5 text-[11px] text-slate-400">
                  {teams.length - approvedCount > 0
                    ? `${teams.length - approvedCount} đội chờ duyệt`
                    : 'Đã duyệt toàn bộ'}
                </div>
              </div>
              <div className="rounded-xl border border-white/8 bg-slate-950/75 p-4">
                <div className="text-[11px] text-slate-400">Tiến độ trận đấu</div>
                <div className="mt-1 font-display text-base font-bold text-white">
                  {hasStarted ? `${completedMatchesCount} / ${matches.length} trận` : 'Chưa bốc thăm'}
                </div>
                <div className="mt-0.5 text-[11px] text-rose-300">
                  {liveMatch ? `LIVE: ${liveMatch.round}` : hasStarted ? 'Hoàn tất / Đã lên lịch' : 'Mở đăng ký'}
                </div>
              </div>
              <div className="rounded-xl border border-white/8 bg-slate-950/75 p-4">
                <div className="text-[11px] text-slate-400">Tổng quỹ thưởng</div>
                <div className="mt-1 font-display text-base font-bold text-amber-300">
                  {formatVND(selectedTournament.prizePool)}
                </div>
                <div className="mt-0.5 text-[11px] text-slate-400">{selectedTournament.format}</div>
              </div>
            </div>

            <div className="grid gap-6 lg:grid-cols-12">
              <div className="space-y-4 lg:col-span-7">
                <div className="rounded-2xl border border-white/8 bg-slate-950/75 p-5">
                  <h3 className="font-display text-sm font-bold text-white">
                    Giới thiệu &amp; Thể thức chính thức
                  </h3>
                  <p className="mt-2 text-xs leading-relaxed text-slate-300">
                    {selectedTournament.description}
                  </p>
                  <ul className="mt-3 space-y-1.5 border-t border-white/8 pt-3 text-xs text-slate-300">
                    {(selectedTournament.rulesSummary ?? selectedGameInfo.officialRules).map(
                      (rule) => (
                        <li key={rule} className="flex items-start gap-2">
                          <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-cyan-400" />
                          <span>{rule}</span>
                        </li>
                      )
                    )}
                  </ul>
                </div>

                {grandFinalMatch && (
                  <div className="rounded-2xl border border-blue-500/25 bg-slate-950/80 p-5">
                    <div className="flex items-center justify-between">
                      <span className="font-mono text-xs font-bold uppercase text-cyan-300">
                        {selectedTournament.status === 'completed'
                          ? 'KẾT QUẢ CHUNG KẾT TỔNG'
                          : 'TRẬN CHUNG KẾT'}
                      </span>
                      <button
                        type="button"
                        onClick={() => setDetailTab('matches')}
                        className="text-xs font-semibold text-cyan-400 hover:underline"
                      >
                        Xem chi tiết trận →
                      </button>
                    </div>
                    <div className="mt-3 flex flex-wrap items-center justify-between gap-3 rounded-xl bg-slate-900/80 px-4 py-3">
                      <div className="flex items-center gap-2">
                        <TeamLogo team={getTeam(grandFinalMatch.teamAId)} size="sm" />
                        <span className="font-display text-sm font-bold text-white">
                          {getTeam(grandFinalMatch.teamAId)?.name ?? 'TBD (Chưa xác định)'}
                        </span>
                      </div>
                      <span className="rounded-lg bg-slate-950 px-3 py-1 font-mono text-sm font-extrabold text-amber-300">
                        {grandFinalMatch.scoreA} : {grandFinalMatch.scoreB}
                      </span>
                      <div className="flex items-center gap-2">
                        <span className="font-display text-sm font-bold text-white">
                          {getTeam(grandFinalMatch.teamBId)?.name ?? 'TBD (Chưa xác định)'}
                        </span>
                        <TeamLogo team={getTeam(grandFinalMatch.teamBId)} size="sm" />
                      </div>
                    </div>
                  </div>
                )}
              </div>

              <div className="space-y-4 lg:col-span-5">
                <div className="rounded-2xl border border-white/8 bg-slate-950/75 p-5">
                  <div className="mb-3 flex items-center justify-between">
                    <h3 className="font-display text-sm font-bold text-white">
                      {hasStarted ? 'Top đội dẫn đầu hiện tại' : 'Đội tuyển đã đăng ký'}
                    </h3>
                    <button
                      type="button"
                      onClick={() =>
                        setDetailTab(
                          hasStarted && selectedTournament.format !== 'Swiss Round'
                            ? 'standings'
                            : hasStarted
                              ? 'matches'
                              : 'teams'
                        )
                      }
                      className="text-xs font-semibold text-cyan-400 hover:underline"
                    >
                      Xem tất cả →
                    </button>
                  </div>
                  <div className="space-y-2 text-xs">
                    {topTeamsPreview.map((t, idx) => (
                      <button
                        key={t.id}
                        type="button"
                        onClick={() => setSelectedRosterTeam(t)}
                        className="flex w-full items-center justify-between rounded-xl border border-white/8 bg-slate-900/70 px-3 py-2 text-left transition hover:border-cyan-500/40"
                      >
                        <div className="flex items-center gap-2.5">
                          <span className="font-mono text-slate-400">#{idx + 1}</span>
                          <TeamLogo team={t} size="xs" />
                          <div>
                            <div className="font-semibold text-white">
                              [{t.tag}] {t.name}
                            </div>
                            <div className="text-[11px] text-slate-400">
                              {t.group ? `Bảng ${t.group} • ` : ''}
                              {t.captainName}
                            </div>
                          </div>
                        </div>
                        <span className="font-mono font-bold text-cyan-300">
                          {hasStarted ? `${t.points}đ` : t.status === 'approved' ? 'Đã duyệt' : 'Chờ duyệt'}
                        </span>
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* SUB-TAB 1: SWISS/WORLDS-STYLE MATCH GRID + CLICK-TO-OPEN DETAIL MODAL */}
        {activeDetailTab === 'matches' && (
          <div className="mt-6">
            {!bracketReady ? (
              <div className="rounded-xl border border-amber-500/30 bg-amber-500/10 p-6 text-center text-sm text-amber-200">
                Giải đấu đang mở đăng ký — lịch thi đấu &amp; phòng Lobby sẽ hiển thị sau khi Ban Tổ chức bốc thăm tạo nhánh đấu.
              </div>
            ) : (
              <div className="rounded-2xl border border-blue-500/25 bg-gradient-to-br from-[#040a1d] via-[#071330] to-[#040a1d] p-5 shadow-2xl">
                <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
                  <div className="font-display text-sm font-bold uppercase tracking-wider text-cyan-300">
                    Lịch &amp; Kết quả trận đấu ({matches.length} trận)
                  </div>
                  <span className="text-[11px] text-slate-400">
                    Nhấn vào từng trận để xem thông số, link live &amp; tỉ số các round
                  </span>
                </div>

                {(() => {
                  const getBoxKey = (round: string) => {
                    const r = round.toLowerCase();
                    if (r.startsWith('swiss •')) {
                      return round.split('(')[0].trim().toUpperCase();
                    }
                    if (r.includes('vòng bảng a')) return 'VÒNG BẢNG A';
                    if (r.includes('vòng bảng b')) return 'VÒNG BẢNG B';
                    if (r.includes('vòng bảng c')) return 'VÒNG BẢNG C';
                    if (r.includes('vòng bảng d')) return 'VÒNG BẢNG D';
                    if (r.includes('vòng tròn')) return 'VÒNG TRÒN (3 TRẬN)';
                    if (r.includes('vòng vớt') || r.includes('play-in')) return 'VÒNG VỚT';
                    if (r.includes('tứ kết') || r.includes('vòng loại')) return 'VÒNG LOẠI • TỨ KẾT';
                    if (r.includes('nhánh thắng')) return 'NHÁNH THẮNG';
                    if (r.includes('nhánh thua')) return 'NHÁNH THUA';
                    if (r.includes('bán kết')) return 'BÁN KẾT';
                    return 'CHUNG KẾT';
                  };

                  const groupedBoxes: { title: string; list: Match[] }[] = [];
                  matches.forEach((m) => {
                    const title = getBoxKey(m.round);
                    const existing = groupedBoxes.find((b) => b.title === title);
                    if (existing) {
                      existing.list.push(m);
                    } else {
                      groupedBoxes.push({ title, list: [m] });
                    }
                  });

                  return (
                    <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
                      {groupedBoxes.map((box) => {
                        const hasLive = box.list.some((m) => m.status === 'live');
                        const isFinalBox = box.title === 'CHUNG KẾT';
                        return (
                          <div
                            key={box.title}
                            className={`overflow-hidden rounded-xl border bg-[#060d22] ${
                              hasLive
                                ? 'border-cyan-400 shadow-lg shadow-cyan-500/20'
                                : isFinalBox
                                  ? 'border-amber-400/50 shadow-lg shadow-amber-500/10'
                                  : 'border-blue-400/25'
                            }`}
                          >
                            {/* Blue Broadcast Header Bar */}
                            <div
                              className={`flex items-center justify-between px-3.5 py-2 font-mono text-xs font-extrabold tracking-wider text-white ${
                                hasLive
                                  ? 'bg-gradient-to-r from-cyan-600 to-blue-600'
                                  : isFinalBox
                                    ? 'bg-gradient-to-r from-amber-600 to-amber-500 text-slate-950'
                                    : 'bg-gradient-to-r from-blue-700 to-blue-600'
                              }`}
                            >
                              <span>{box.title}</span>
                              <span className="flex items-center gap-1.5 text-[10px] font-bold">
                                {hasLive && (
                                  <span className="inline-flex items-center gap-1 rounded bg-rose-600 px-1.5 py-0.5 text-white">
                                    <span className="h-1.5 w-1.5 animate-ping rounded-full bg-white" />
                                    LIVE
                                  </span>
                                )}
                                <span>{box.list.length} trận</span>
                              </span>
                            </div>

                            {/* Compact Match Rows grouped by Sub-Round (Vòng 1, Vòng 2, ...) when applicable */}
                            <div className="divide-y divide-white/8">
                              {(() => {
                                const hasSubRounds = box.list.some((m) =>
                                  m.round.includes('• Vòng ')
                                );
                                const renderRow = (m: Match) => {
                                  const teamA = getTeam(m.teamAId);
                                  const teamB = getTeam(m.teamBId);
                                  const isLive = m.status === 'live';
                                  const aWon = Boolean(m.winnerId && m.winnerId === m.teamAId);
                                  const bWon = Boolean(m.winnerId && m.winnerId === m.teamBId);

                                  return (
                                    <button
                                      key={m.id}
                                      type="button"
                                      onClick={() => setSelectedMatchId(m.id)}
                                      className={`flex w-full items-center justify-between gap-2 px-3 py-2.5 text-left text-xs transition ${
                                        isLive
                                          ? 'bg-rose-500/15 hover:bg-rose-500/25'
                                          : 'hover:bg-blue-500/10'
                                      }`}
                                    >
                                      {m.participantIds !== undefined ? (
                                        m.participantIds.length > 0 ? (
                                          <>
                                            <div className="flex min-w-0 items-center gap-2">
                                              <span className="shrink-0 font-mono text-[11px] font-bold text-cyan-300">
                                                {m.round.includes('•')
                                                  ? m.round.split('•').pop()?.trim()
                                                  : m.round}
                                              </span>
                                              {teamA && <TeamLogo team={teamA} size="xs" />}
                                              <span className="truncate font-semibold text-white">
                                                {teamA
                                                  ? m.winnerId
                                                    ? `Thắng: ${teamA.tag}`
                                                    : `Dẫn: ${teamA.tag}`
                                                  : `Lobby ${m.participantIds.length} Team`}
                                              </span>
                                            </div>
                                            <span
                                              className={`shrink-0 rounded px-2 py-0.5 font-mono text-[11px] font-bold ${
                                                isLive
                                                  ? 'bg-rose-500 text-white'
                                                  : m.status === 'scheduled'
                                                    ? 'bg-slate-900 text-slate-400'
                                                    : 'bg-emerald-500/20 text-emerald-300'
                                              }`}
                                            >
                                              {isLive
                                                ? `LIVE • +${m.scoreA}đ`
                                                : m.status === 'scheduled'
                                                  ? 'Sắp đấu'
                                                  : `+${m.scoreA}đ`}
                                            </span>
                                          </>
                                        ) : (
                                          <>
                                            <span className="truncate text-slate-400">
                                              Chưa xác định đội
                                            </span>
                                            <span className="shrink-0 rounded bg-slate-900 px-2 py-0.5 font-mono text-[10px] text-slate-400">
                                              TBD
                                            </span>
                                          </>
                                        )
                                      ) : (
                                        <>
                                          <div
                                            className={`flex min-w-0 flex-1 items-center gap-2 ${
                                              aWon ? 'font-bold text-emerald-300' : 'text-slate-300'
                                            }`}
                                          >
                                            <TeamLogo team={teamA} size="xs" />
                                            <span className="truncate font-mono">
                                              {teamA?.tag ?? 'TBD'}
                                            </span>
                                          </div>

                                          <div
                                            className={`shrink-0 rounded px-2.5 py-0.5 font-mono text-xs font-extrabold ${
                                              isLive
                                                ? 'bg-rose-500 text-white shadow shadow-rose-500/40'
                                                : m.status === 'scheduled'
                                                  ? 'bg-slate-900 text-slate-400'
                                                  : 'bg-slate-900 text-cyan-300'
                                            }`}
                                          >
                                            {m.status === 'scheduled' && !m.teamAId
                                              ? 'TBD'
                                              : `${m.scoreA} - ${m.scoreB}`}
                                          </div>

                                          <div
                                            className={`flex min-w-0 flex-1 items-center justify-end gap-2 ${
                                              bWon ? 'font-bold text-emerald-300' : 'text-slate-300'
                                            }`}
                                          >
                                            <span className="truncate font-mono">
                                              {teamB?.tag ?? 'TBD'}
                                            </span>
                                            <TeamLogo team={teamB} size="xs" />
                                          </div>
                                        </>
                                      )}
                                    </button>
                                  );
                                };

                                if (!hasSubRounds) {
                                  return box.list.map(renderRow);
                                }

                                const subGroups: { label: string; items: Match[] }[] = [];
                                box.list.forEach((m) => {
                                  const label = m.round.includes('• Vòng ')
                                    ? `Vòng ${m.round.split('• Vòng ').pop()?.trim()}`
                                    : 'Khác';
                                  const found = subGroups.find((sg) => sg.label === label);
                                  if (found) found.items.push(m);
                                  else subGroups.push({ label, items: [m] });
                                });

                                return subGroups.map((sg) => (
                                  <div key={sg.label} className="divide-y divide-white/6">
                                    <div className="bg-slate-900/90 px-3 py-1.5 font-mono text-[10px] font-bold uppercase tracking-wider text-cyan-300">
                                      {sg.label}
                                    </div>
                                    {sg.items.map(renderRow)}
                                  </div>
                                ));
                              })()}
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  );
                })()}
              </div>
            )}
          </div>
        )}

        {/* MATCH DETAIL MODAL (OPENS WHEN CLICKING ANY MATCH IN MATCHES OR BRACKET TAB) */}
        {activeMatch && (activeDetailTab === 'matches' || activeDetailTab === 'bracket') && (
          <div
            className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/80 p-4 backdrop-blur-sm"
            onClick={() => setSelectedMatchId(null)}
          >
            <div
              className="max-h-[88vh] w-full max-w-2xl overflow-y-auto rounded-2xl border border-blue-400/30 bg-slate-950 p-6 shadow-2xl"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="border-b border-white/8 pb-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-mono text-xs text-cyan-400">
                      CHI TIẾT TRẬN ĐẤU • {activeMatch.round}
                    </span>
                    {activeMatch.winnerId && getTeam(activeMatch.winnerId) && (
                      <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/20 px-2.5 py-0.5 text-[11px] font-bold text-emerald-300">
                        🏆 Thắng: [{getTeam(activeMatch.winnerId)?.tag}] {getTeam(activeMatch.winnerId)?.name}
                      </span>
                    )}
                  </div>
                  <div className="flex items-center gap-2">
                    {activeRole === 'captain' &&
                      activeMatch.status === 'scheduled' &&
                      (activeMatch.participantIds !== undefined
                        ? activeMatch.participantIds.length > 0
                        : Boolean(activeMatch.teamAId && activeMatch.teamBId)) && (
                      <button
                        type="button"
                        onClick={() => onStartMatch(activeMatch.id)}
                        className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-500/20 px-3 py-1.5 text-xs font-semibold text-emerald-300 ring-1 ring-emerald-500/40"
                      >
                        <Play className="h-3.5 w-3.5" />
                        Bắt đầu trận đấu
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => setSelectedMatchId(null)}
                      className="rounded-lg border border-white/10 bg-slate-900 p-1.5 text-slate-400 hover:text-white"
                    >
                      <X className="h-4 w-4" />
                    </button>
                  </div>
                </div>

                {activeMatch.participantIds !== undefined ? (
                  <h3 className="mt-2 font-display text-lg font-bold text-white">
                    {activeMatch.participantIds.length > 0
                      ? `Lobby ${activeMatch.participantIds.length} Team • ${activeMatch.round}`
                      : 'Chưa xác định đội tham gia'}
                  </h3>
                ) : (
                  (() => {
                    const tA = getTeam(activeMatch.teamAId);
                    const tB = getTeam(activeMatch.teamBId);
                    return (
                      <div className="mt-3 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-white/8 bg-slate-900/70 px-4 py-3">
                        <div className="flex items-center gap-2.5">
                          <TeamLogo team={tA} size="md" />
                          <div>
                            <div className="font-display text-sm font-bold text-white">
                              {tA?.name ?? 'TBD'}
                            </div>
                            <div className="font-mono text-[10px] text-slate-400">
                              {tA?.tag ?? 'TBD'}
                            </div>
                          </div>
                        </div>

                        <div className="rounded-lg border border-cyan-500/30 bg-slate-950 px-3.5 py-1.5 font-mono text-lg font-extrabold text-cyan-300">
                          {activeMatch.scoreA} : {activeMatch.scoreB}
                        </div>

                        <div className="flex items-center gap-2.5 text-right">
                          <div>
                            <div className="font-display text-sm font-bold text-white">
                              {tB?.name ?? 'TBD'}
                            </div>
                            <div className="font-mono text-[10px] text-slate-400">
                              {tB?.tag ?? 'TBD'}
                            </div>
                          </div>
                          <TeamLogo team={tB} size="md" />
                        </div>
                      </div>
                    );
                  })()
                )}
              </div>

              <div className="mt-4 space-y-3 text-xs">
                <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-white/8 bg-slate-900/75 px-4 py-3">
                  <div className="space-y-0.5">
                    <div className="text-[11px] text-slate-400">
                      Lobby: <code className="font-mono text-cyan-300">{activeMatch.lobbyId}</code> •
                      Pass: <code className="font-mono text-amber-300">{activeMatch.lobbyPass}</code>
                    </div>
                    <div className="text-[11px] text-slate-400">
                      Lịch: <span className="text-slate-200">{activeMatch.scheduledTime}</span>
                    </div>
                  </div>

                  <a
                    href={
                      activeMatch.liveStreamUrl ??
                      `https://youtube.com/live/${activeMatch.id.toLowerCase()}`
                    }
                    target="_blank"
                    rel="noreferrer"
                    className={`inline-flex items-center gap-1.5 rounded-xl px-3 py-2 font-semibold transition ${
                      activeMatch.status === 'live'
                        ? 'bg-rose-500/20 text-rose-300 ring-1 ring-rose-500/40 hover:bg-rose-500/30'
                        : 'border border-cyan-500/30 bg-cyan-500/10 text-cyan-300 hover:bg-cyan-500/20'
                    }`}
                  >
                    <Radio className="h-3.5 w-3.5" />
                    {activeMatch.status === 'live' ? 'Xem Live' : 'Link Phát sóng'}
                    <ExternalLink className="h-3 w-3" />
                  </a>
                </div>

                {activeMatch.matchStats && (
                  <div className="grid gap-2.5 sm:grid-cols-2">
                    <div className="rounded-xl border border-white/8 bg-slate-900/60 p-3">
                      <div className="text-[10px] uppercase tracking-wider text-slate-400">
                        Bản đồ &amp; Chế độ
                      </div>
                      <div className="mt-0.5 font-semibold text-white">
                        {activeMatch.matchStats.mapOrMode}
                      </div>
                    </div>
                    <div className="rounded-xl border border-white/8 bg-slate-900/60 p-3">
                      <div className="text-[10px] uppercase tracking-wider text-slate-400">
                        Thể thức &amp; Thời lượng
                      </div>
                      <div className="mt-0.5 font-semibold text-white">
                        {activeMatch.matchStats.formatLabel}
                        {activeMatch.matchStats.duration ? ` • ${activeMatch.matchStats.duration}` : ''}
                      </div>
                    </div>
                    {(activeMatch.matchStats.mvpPlayer || activeMatch.matchStats.highlightStat) && (
                      <div className="rounded-xl border border-white/8 bg-slate-900/60 p-3 sm:col-span-2">
                        <div className="text-[10px] uppercase tracking-wider text-slate-400">
                          MVP / Thông số nổi bật
                        </div>
                        <div className="mt-0.5 font-semibold text-cyan-300">
                          {activeMatch.matchStats.mvpPlayer ?? 'Đang cập nhật'}
                          {activeMatch.matchStats.highlightStat
                            ? ` — ${activeMatch.matchStats.highlightStat}`
                            : ''}
                        </div>
                      </div>
                    )}
                  </div>
                )}

                {activeMatch.participantIds && activeMatch.participantIds.length > 0 && (
                  <div className="rounded-xl border border-white/8 bg-slate-900/60 p-3.5">
                    <div className="mb-2 flex items-center justify-between font-semibold text-slate-200">
                      <span>Bảng điểm tích lũy ({activeMatch.participantIds.length} Team)</span>
                      {activeMatch.lobbyStandings && activeMatch.lobbyStandings.length > 0 && (
                        <span className="font-mono text-[10px] text-cyan-300">
                          Cộng dồn đến {activeMatch.round.split('•').pop()?.trim()}
                        </span>
                      )}
                    </div>
                    {activeMatch.lobbyStandings && activeMatch.lobbyStandings.length > 0 ? (
                      <div className="space-y-1.5">
                        {activeMatch.lobbyStandings.map((row, idx) => {
                          const t = getTeam(row.teamId);
                          if (!t) return null;
                          const isMatchPoint = row.totalPoints >= 40;
                          return (
                            <div
                              key={t.id}
                              className="flex items-center justify-between rounded-lg bg-slate-950/75 px-3 py-2"
                            >
                              <span className="flex items-center gap-2 text-slate-200">
                                <span className="w-5 font-mono text-slate-400">#{idx + 1}</span>
                                <TeamLogo team={t} size="xs" />
                                <span className="font-medium">
                                  [{t.tag}] {t.name}
                                </span>
                                {isMatchPoint && (
                                  <span className="rounded bg-amber-500/20 px-1.5 py-0.5 text-[10px] font-semibold text-amber-300">
                                    Match Point
                                  </span>
                                )}
                              </span>
                              <div className="flex items-center gap-3 font-mono">
                                <span className="text-[11px] text-emerald-300">
                                  +{row.roundPoints}đ
                                </span>
                                <span className="min-w-[42px] text-right font-bold text-cyan-300">
                                  {row.totalPoints}đ
                                </span>
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    ) : (
                      <div className="grid gap-1.5 sm:grid-cols-2">
                        {activeMatch.participantIds
                          .map((pid) => getTeam(pid))
                          .filter((t): t is Team => Boolean(t))
                          .sort((a, b) => b.points - a.points)
                          .map((t, idx) => (
                            <div
                              key={t.id}
                              className="flex items-center justify-between rounded-lg bg-slate-950/70 px-2.5 py-1.5"
                            >
                              <span className="flex items-center gap-2 text-slate-200">
                                <span className="font-mono text-slate-400">#{idx + 1}</span>
                                <TeamLogo team={t} size="xs" />
                                <span>
                                  [{t.tag}] {t.name}
                                </span>
                              </span>
                              <span className="font-mono font-bold text-cyan-300">{t.points}đ</span>
                            </div>
                          ))}
                      </div>
                    )}
                  </div>
                )}

                <div className="rounded-xl border border-white/8 bg-slate-900/60 p-3.5">
                  <div className="mb-2 flex items-center gap-1.5 font-semibold text-slate-200">
                    <BarChart3 className="h-3.5 w-3.5 text-cyan-400" />
                    Tỉ số các Round / Ván đấu
                  </div>
                  {activeMatch.roundScores && activeMatch.roundScores.length > 0 ? (
                    <div className="space-y-1.5">
                      {activeMatch.roundScores.map((r) => (
                        <div
                          key={r.roundLabel}
                          className="flex flex-wrap items-center justify-between gap-2 rounded-lg bg-slate-950/75 px-3 py-2"
                        >
                          <div>
                            <span className="font-mono font-semibold text-cyan-300">
                              {r.roundLabel}
                            </span>
                            {r.detail && !activeMatch.participantIds && (
                              <span className="ml-2 text-[11px] text-slate-400">• {r.detail}</span>
                            )}
                          </div>
                          <div className="flex items-center gap-2">
                            <span className="font-mono font-bold text-white">{r.scoreLabel}</span>
                            {r.winnerOrLeader && (
                              <span className="rounded-full bg-emerald-500/15 px-2 py-0.5 text-[10px] font-semibold text-emerald-300">
                                {r.winnerOrLeader}
                              </span>
                            )}
                          </div>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div className="rounded-lg bg-slate-950/60 px-3 py-2 text-[11px] text-slate-400">
                      Trận đấu chưa diễn ra.
                    </div>
                  )}
                </div>

                {activeRole === 'captain' && (
                  <div className="space-y-3 border-t border-white/8 pt-3">
                    <div className="font-semibold text-slate-300">Nộp minh chứng kết quả:</div>
                    <div className="grid gap-2 sm:grid-cols-2">
                      <button
                        type="button"
                        onClick={() => setFileType('screenshot')}
                        className={`rounded-xl border p-2.5 text-left ${
                          fileType === 'screenshot'
                            ? 'border-cyan-500 bg-cyan-500/15 text-white'
                            : 'border-white/8 bg-slate-900 text-slate-400'
                        }`}
                      >
                        <div className="font-semibold">Ảnh chụp (.png)</div>
                      </button>
                      <button
                        type="button"
                        onClick={() => setFileType('replay')}
                        className={`rounded-xl border p-2.5 text-left ${
                          fileType === 'replay'
                            ? 'border-cyan-500 bg-cyan-500/15 text-white'
                            : 'border-white/8 bg-slate-900 text-slate-400'
                        }`}
                      >
                        <div className="font-semibold">Replay (.rofl / .dem)</div>
                      </button>
                    </div>
                    <div className="grid gap-2 sm:grid-cols-2">
                      <button
                        type="button"
                        onClick={() => setScenario('valid')}
                        className={`rounded-xl border p-2.5 text-left ${
                          scenario === 'valid'
                            ? 'border-emerald-500 bg-emerald-500/15 text-emerald-200'
                            : 'border-white/8 bg-slate-900 text-slate-400'
                        }`}
                      >
                        <div className="font-semibold">Minh chứng Hợp lệ</div>
                      </button>
                      <button
                        type="button"
                        onClick={() => setScenario('violation')}
                        className={`rounded-xl border p-2.5 text-left ${
                          scenario === 'violation'
                            ? 'border-rose-500 bg-rose-500/15 text-rose-200'
                            : 'border-white/8 bg-slate-900 text-slate-400'
                        }`}
                      >
                        <div className="font-semibold">Mẫu nghi vấn Smurf</div>
                      </button>
                    </div>
                    <button
                      type="button"
                      onClick={() => onSubmitEvidence(activeMatch.id, fileType, scenario)}
                      className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-cyan-500 px-4 py-2.5 font-semibold text-slate-950 hover:bg-cyan-400"
                    >
                      <ImageUp className="h-4 w-4" />
                      Nộp minh chứng
                    </button>
                  </div>
                )}
              </div>
            </div>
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
                {teams.map((t) => {
                  const coachCount = t.members.filter((m) => m.role === 'HLV').length;
                  const playerCount = t.members.length - coachCount;
                  return (
                    <div
                      key={t.id}
                      role="button"
                      tabIndex={0}
                      onClick={() => setSelectedRosterTeam(t)}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter' || e.key === ' ') {
                          e.preventDefault();
                          setSelectedRosterTeam(t);
                        }
                      }}
                      className="flex cursor-pointer flex-col justify-between rounded-xl border border-white/8 bg-slate-950/80 p-4 text-left transition hover:border-cyan-500/40 hover:bg-slate-900/80"
                    >
                      <div>
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-2">
                            <TeamLogo team={t} size="sm" />
                            <span className="font-mono text-xs font-bold text-cyan-400">[{t.tag}]</span>
                          </div>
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
                          {t.captainName}
                        </div>
                        <div className="mt-2.5 flex items-center justify-between border-t border-white/6 pt-2 text-[11px] text-slate-300">
                          <span>
                            {playerCount} Tuyển thủ{coachCount > 0 ? ` • ${coachCount} HLV` : ''}
                          </span>
                          <span className="font-semibold text-cyan-400">Chi tiết →</span>
                        </div>
                      </div>

                      {activeRole === 'organizer' && t.status === 'pending' && (
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            onApproveTeam(t.id);
                          }}
                          className="mt-3 w-full rounded-lg bg-amber-500/20 py-1.5 text-xs font-semibold text-amber-300 ring-1 ring-amber-500/40 hover:bg-amber-500/30"
                        >
                          Duyệt &amp; Xác nhận lệ phí
                        </button>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        )}

        {/* SUB-TAB 3: STANDINGS (GROUP A/B, SWISS, CYCLE) */}
        {activeDetailTab === 'standings' && (
          <TournamentStandingsView
            tournament={selectedTournament}
            teams={teams}
            onSelectTeam={(t) => setSelectedRosterTeam(t)}
          />
        )}

        {/* SUB-TAB 4: KNOCKOUT BRACKET & OVERLAY */}
        {activeDetailTab === 'bracket' && (
          <TournamentBracketView
            tournament={selectedTournament}
            teams={teams}
            matches={matches}
            onSelectMatch={(matchId) => setSelectedMatchId(matchId)}
          />
        )}
      </div>

      {/* TEAM ROSTER MODAL (PLAYERS & COACH) */}
      {selectedRosterTeam && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/80 p-4 backdrop-blur-sm"
          onClick={() => setSelectedRosterTeam(null)}
        >
          <div
            className="max-h-[85vh] w-full max-w-2xl overflow-y-auto rounded-2xl border border-white/15 bg-slate-900 p-6 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-4 border-b border-white/10 pb-4">
              <div>
                <div className="flex items-center gap-2.5">
                  <TeamLogo team={selectedRosterTeam} size="md" />
                  <span className="rounded-lg bg-cyan-500/15 px-2.5 py-0.5 font-mono text-xs font-bold text-cyan-300">
                    [{selectedRosterTeam.tag}]
                  </span>
                  <h3 className="font-display text-xl font-bold text-white">
                    {selectedRosterTeam.name}
                  </h3>
                </div>
                <p className="mt-1 text-xs text-slate-400">
                  Đội trưởng: <span className="text-slate-200">{selectedRosterTeam.captainName}</span>
                  {selectedRosterTeam.group ? ` • Bảng ${selectedRosterTeam.group}` : ''}
                  {selectedRosterTeam.points > 0 ? ` • ${selectedRosterTeam.points} điểm` : ''}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setSelectedRosterTeam(null)}
                className="rounded-lg border border-white/10 bg-slate-800 p-1.5 text-slate-400 hover:text-white"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {/* Coach / HLV Section */}
            <div className="mt-4">
              <div className="mb-2 text-xs font-semibold uppercase tracking-wider text-amber-300">
                Ban huấn luyện (Coach / HLV)
              </div>
              {selectedRosterTeam.members.filter((m) => m.role === 'HLV').length > 0 ? (
                <div className="grid gap-2 sm:grid-cols-2">
                  {selectedRosterTeam.members
                    .filter((m) => m.role === 'HLV')
                    .map((coach) => (
                      <div
                        key={coach.id}
                        className="flex items-center justify-between gap-2 rounded-xl border border-amber-500/25 bg-amber-500/10 px-3.5 py-2.5 text-xs"
                      >
                        <div>
                          <div className="font-semibold text-white">{coach.ign}</div>
                          <div className="text-[11px] text-amber-200/80">
                            Rank: {coach.registeredRank} • Uy tín: {coach.integrityScore}%
                          </div>
                          {selectedTournament.gameId !== 'delta_force' && coach.trackerUrl && (
                            <a
                              href={coach.trackerUrl}
                              target="_blank"
                              rel="noreferrer"
                              className="mt-1 inline-flex items-center gap-1 text-[11px] font-medium text-cyan-300 hover:underline"
                            >
                              tracker.gg <ExternalLink className="h-3 w-3" />
                            </a>
                          )}
                        </div>
                        <span className="rounded-full bg-amber-500/20 px-2 py-0.5 text-[10px] font-bold text-amber-300">
                          HLV
                        </span>
                      </div>
                    ))}
                </div>
              ) : (
                <div className="rounded-xl border border-white/8 bg-slate-950/60 px-3.5 py-2.5 text-xs text-slate-400">
                  Đội chưa đăng ký Huấn luyện viên (HLV).
                </div>
              )}
            </div>

            {/* Players Section */}
            <div className="mt-5">
              <div className="mb-2 text-xs font-semibold uppercase tracking-wider text-cyan-300">
                Danh sách Tuyển thủ ({selectedRosterTeam.members.filter((m) => m.role !== 'HLV').length})
              </div>
              <div className="space-y-2">
                {selectedRosterTeam.members
                  .filter((m) => m.role !== 'HLV')
                  .map((player) => (
                    <div
                      key={player.id}
                      className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-white/8 bg-slate-950/75 px-3.5 py-2.5 text-xs"
                    >
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="font-semibold text-white">{player.ign}</span>
                          <span
                            className={`rounded-full px-2 py-0.5 text-[10px] font-semibold ${
                              player.role === 'Đội chính'
                                ? 'bg-cyan-500/15 text-cyan-300'
                                : 'bg-slate-800 text-slate-300'
                            }`}
                          >
                            {player.role}
                          </span>
                        </div>
                        <div className="mt-0.5 text-[11px] text-slate-400">
                          {selectedTournament.gameId === 'delta_force' ? (
                            <span>Mức rank in-game: {player.registeredRank}</span>
                          ) : (
                            <span>
                              Rank đăng ký: {player.registeredRank} • Tracker: {player.trackerRank}
                            </span>
                          )}
                        </div>
                        {selectedTournament.gameId !== 'delta_force' && player.trackerUrl && (
                          <a
                            href={player.trackerUrl}
                            target="_blank"
                            rel="noreferrer"
                            className="mt-1 inline-flex items-center gap-1 text-[11px] font-medium text-cyan-400 hover:underline"
                          >
                            Xem hồ sơ tracker.gg <ExternalLink className="h-3 w-3" />
                          </a>
                        )}
                      </div>
                      <div className="text-right font-mono">
                        <div className="text-emerald-300">WR {player.winRate}</div>
                        <div className="text-[11px] text-slate-400">
                          Uy tín {player.integrityScore}%
                        </div>
                      </div>
                    </div>
                  ))}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
