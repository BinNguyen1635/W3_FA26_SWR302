import { useState } from 'react';
import {
  AlertTriangle,
  Bot,
  CheckCircle2,
  Cpu,
  MessageSquare,
  ScanSearch,
  Send,
  ShieldAlert,
  Sparkles,
  Terminal,
} from 'lucide-react';
import type { ActorRole, DisputeTicket, Match, Team } from '../types/tournament';
import {
  type AgentChatMessage,
  buildAgentVerificationSteps,
  queryAiRefereeAgent,
} from '../services/aiRefereeAgent';

interface AiRefereePageProps {
  activeRole: ActorRole;
  teams: Team[];
  matches: Match[];
  disputes: DisputeTicket[];
  onRunAiVerification: (matchId: string) => void;
  onConfirmDisqualify: (matchId: string) => void;
}

const QUICK_PROMPTS = [
  'Tóm tắt tình trạng trận đang chọn',
  'Kiểm tra độ tin cậy OCR & Hash',
  'Tại sao lại đề xuất Disqualify?',
  'Kiểm tra hồ sơ khiếu nại liên quan',
];

export function AiRefereePage({
  activeRole,
  teams,
  matches,
  disputes,
  onRunAiVerification,
  onConfirmDisqualify,
}: AiRefereePageProps) {
  const [selectedMatchId, setSelectedMatchId] = useState('M-SF1');
  const [chatInput, setChatInput] = useState('');
  const [messages, setMessages] = useState<AgentChatMessage[]>([
    {
      id: 'init-1',
      sender: 'agent',
      timestamp: '16:15',
      toolsUsed: ['RefereeAgent.boot()'],
      text: 'Xin chào! Tôi là **AI Referee Assistant Agent**. Tôi tự động kiểm tra Hash chống giả mạo, đọc bảng điểm bằng OCR, đối soát Tracker in-game và giải đáp mọi thắc mắc về bằng chứng trận đấu.',
    },
  ]);

  const submittedMatches = matches.filter((m) => m.evidence);
  const activeMatch =
    matches.find((m) => m.id === selectedMatchId && m.evidence) ?? submittedMatches[0];
  const getTeam = (id: string | null) => teams.find((t) => t.id === id);

  const agentSteps = activeMatch ? buildAgentVerificationSteps(activeMatch) : [];

  const handleAskAgent = (promptText?: string) => {
    const text = (promptText ?? chatInput).trim();
    if (!text) return;

    const userMsg: AgentChatMessage = {
      id: `user-${Date.now()}`,
      sender: 'user',
      timestamp: new Date().toLocaleTimeString('vi-VN', {
        hour: '2-digit',
        minute: '2-digit',
      }),
      text,
    };

    const reply = queryAiRefereeAgent(text, {
      match: activeMatch,
      teams,
      disputes,
    });

    setMessages((prev) => [...prev, userMsg, reply]);
    if (!promptText) setChatInput('');
  };

  return (
    <div className="mx-auto max-w-7xl space-y-6 px-4 py-10 sm:px-6">
      {/* Header */}
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-slate-800 pb-5">
        <div>
          <div className="inline-flex items-center gap-2 text-xs font-semibold text-violet-400">
            <ScanSearch className="h-4 w-4" />
            <span>AI Referee Assistant Agent</span>
          </div>
          <h1 className="mt-1 font-display text-2xl font-bold text-white sm:text-3xl">
            Trợ lý Trọng tài AI &amp; Xác minh Minh chứng
          </h1>
          <p className="mt-1 text-sm text-slate-400">
            {activeRole === 'ai_referee'
              ? 'Agent tự động chạy chuỗi công cụ Anti-Tamper, OCR, Tracker API và hỗ trợ hỏi đáp trực tiếp.'
              : 'Xem chuỗi phân tích của AI Referee Agent, hỏi đáp chi tiết bằng chứng và nhấn Confirm khi có đề xuất Disqualify.'}
          </p>
        </div>

        <span className="inline-flex items-center gap-2 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-3 py-1.5 font-mono text-xs text-emerald-300">
          <span className="h-2 w-2 animate-pulse rounded-full bg-emerald-400" />
          AGENT ONLINE • 4 TOOLS READY
        </span>
      </div>

      {/* Main Grid: Left = Agent Pipeline & Verdict | Right = Interactive Agent Chat */}
      <div className="grid gap-6 lg:grid-cols-12">
        {/* Left 7 Cols */}
        <div className="space-y-5 lg:col-span-7">
          {!activeMatch?.evidence ? (
            <div className="glass-panel rounded-2xl p-8 text-center text-sm text-slate-300">
              Hiện chưa có minh chứng trận đấu nào được Đội trưởng gửi lên hệ thống.
            </div>
          ) : (
            <>
              {submittedMatches.length > 1 && (
                <div className="flex flex-wrap gap-2">
                  {submittedMatches.map((m) => (
                    <button
                      key={m.id}
                      type="button"
                      onClick={() => setSelectedMatchId(m.id)}
                      className={`rounded-xl border px-3.5 py-2 text-xs font-semibold ${
                        activeMatch.id === m.id
                          ? 'border-violet-500 bg-violet-500/20 text-violet-200'
                          : 'border-slate-800 bg-slate-900 text-slate-400'
                      }`}
                    >
                      {m.round}: {getTeam(m.teamAId)?.tag} vs {getTeam(m.teamBId)?.tag}
                    </button>
                  ))}
                </div>
              )}

              {/* OCR + Tracker Summary */}
              <div className="glass-panel space-y-4 rounded-2xl p-5">
                <div className="flex items-center justify-between">
                  <span className="inline-flex items-center gap-2 font-mono text-xs font-semibold text-violet-300">
                    <Cpu className="h-4 w-4" /> DỮ LIỆU ĐẦU VÀO ({activeMatch.evidence.fileName})
                  </span>
                  <span className="rounded-md bg-slate-900 px-2 py-1 font-mono text-[11px] text-slate-400">
                    {activeMatch.round}
                  </span>
                </div>

                <div className="grid grid-cols-2 gap-3 text-xs sm:grid-cols-4">
                  <div className="rounded-xl bg-slate-950 p-3">
                    <div className="text-slate-400">Tỷ số OCR</div>
                    <div className="mt-1 font-display text-lg font-bold text-white">
                      {activeMatch.evidence.ocrResult.extractedScoreA} -{' '}
                      {activeMatch.evidence.ocrResult.extractedScoreB}
                    </div>
                  </div>
                  <div className="rounded-xl bg-slate-950 p-3">
                    <div className="text-slate-400">Độ tin cậy</div>
                    <div className="mt-1 font-display text-lg font-bold text-emerald-400">
                      {activeMatch.evidence.ocrResult.confidence}%
                    </div>
                  </div>
                  <div className="rounded-xl bg-slate-950 p-3">
                    <div className="text-slate-400">MVP</div>
                    <div className="mt-1 font-semibold text-cyan-300">
                      {activeMatch.evidence.ocrResult.mvpPlayer}
                    </div>
                  </div>
                  <div className="rounded-xl bg-slate-950 p-3">
                    <div className="text-slate-400">Thời gian</div>
                    <div className="mt-1 font-display text-lg font-bold text-white">
                      {activeMatch.evidence.ocrResult.processingTimeSec}s
                    </div>
                  </div>
                </div>

                {/* Agent Tool Execution Trace */}
                <div className="rounded-xl border border-slate-800 bg-slate-950/90 p-4">
                  <div className="mb-3 flex items-center gap-2 font-mono text-xs font-semibold text-cyan-300">
                    <Terminal className="h-3.5 w-3.5" />
                    AGENT REASONING &amp; TOOL-CALLING TRACE
                  </div>
                  <div className="space-y-2.5">
                    {agentSteps.map((st) => (
                      <div
                        key={st.id}
                        className="flex items-start justify-between gap-3 rounded-lg border border-slate-800/80 bg-slate-900/60 p-2.5 text-xs"
                      >
                        <div className="flex items-start gap-2">
                          {st.status === 'warning' ? (
                            <ShieldAlert className="mt-0.5 h-3.5 w-3.5 shrink-0 text-amber-400" />
                          ) : (
                            <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-400" />
                          )}
                          <div>
                            <div className="font-mono text-[11px] font-semibold text-violet-300">
                              {st.tool}
                            </div>
                            <div className="mt-0.5 text-slate-300">{st.detail}</div>
                          </div>
                        </div>
                        <span className="shrink-0 font-mono text-[10px] text-slate-500">
                          {st.durationMs}ms
                        </span>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Action Footer */}
                <div className="pt-1">
                  {activeRole === 'ai_referee' &&
                    activeMatch.status === 'evidence_submitted' && (
                      <button
                        type="button"
                        onClick={() => {
                          onRunAiVerification(activeMatch.id);
                          handleAskAgent('Tóm tắt tình trạng trận đang chọn');
                        }}
                        className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-violet-500 px-4 py-3 text-xs font-semibold text-white transition hover:bg-violet-400"
                      >
                        <Sparkles className="h-4 w-4" />
                        Thực thi Phán quyết Đề xuất của AI Agent
                      </button>
                    )}

                  {activeRole === 'organizer' &&
                    activeMatch.status === 'flagged_violation' && (
                      <button
                        type="button"
                        onClick={() => onConfirmDisqualify(activeMatch.id)}
                        className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-rose-500 px-4 py-3 text-xs font-semibold text-white transition hover:bg-rose-400"
                      >
                        <AlertTriangle className="h-4 w-4" />
                        Trọng tài Con người: Confirm Disqualify
                      </button>
                    )}

                  {activeRole === 'organizer' &&
                    activeMatch.status === 'evidence_submitted' && (
                      <div className="rounded-xl border border-slate-800 bg-slate-950 p-3 text-xs text-slate-400">
                        Đang chờ <strong>Trọng tài AI</strong> thực thi bước xác minh.
                      </div>
                    )}

                  {activeRole === 'ai_referee' &&
                    activeMatch.status === 'flagged_violation' && (
                      <div className="rounded-xl border border-amber-500/30 bg-amber-500/10 p-3 text-xs text-amber-200">
                        Đã xuất đề xuất Disqualify. Đang chờ <strong>Ban Tổ chức</strong> nhấn Confirm.
                      </div>
                    )}

                  {(activeMatch.status === 'completed' ||
                    activeMatch.status === 'disqualified') && (
                    <div className="rounded-xl border border-emerald-500/30 bg-emerald-500/10 p-3 text-xs text-emerald-300">
                      ✓ Đã hoàn tất xác minh và cập nhật lên Sơ đồ nhánh đấu.
                    </div>
                  )}
                </div>
              </div>
            </>
          )}
        </div>

        {/* Right 5 Cols: Interactive AI Referee Assistant Chat */}
        <div className="glass-panel flex h-[560px] flex-col rounded-2xl p-5 lg:col-span-5">
          <div className="flex items-center justify-between border-b border-slate-800 pb-3.5">
            <div className="flex items-center gap-2.5">
              <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-violet-500/20 text-violet-300">
                <Bot className="h-4.5 w-4.5" />
              </div>
              <div>
                <h2 className="font-display text-sm font-bold text-white">
                  Hỏi đáp với AI Referee Agent
                </h2>
                <p className="text-[11px] text-slate-400">
                  Truy vấn trực tiếp OCR, Tracker &amp; Khiếu nại
                </p>
              </div>
            </div>
            <MessageSquare className="h-4 w-4 text-slate-500" />
          </div>

          {/* Messages */}
          <div className="my-3 flex-1 space-y-3 overflow-y-auto pr-1 text-xs">
            {messages.map((msg) => (
              <div
                key={msg.id}
                className={`flex flex-col ${
                  msg.sender === 'user' ? 'items-end' : 'items-start'
                }`}
              >
                <div
                  className={`max-w-[90%] whitespace-pre-line rounded-2xl px-3.5 py-2.5 leading-relaxed ${
                    msg.sender === 'user'
                      ? 'bg-cyan-500/20 text-cyan-100 ring-1 ring-cyan-500/30'
                      : 'border border-slate-800 bg-slate-950/90 text-slate-200'
                  }`}
                >
                  {msg.toolsUsed && msg.toolsUsed.length > 0 && (
                    <div className="mb-1.5 flex flex-wrap gap-1">
                      {msg.toolsUsed.map((tool) => (
                        <span
                          key={tool}
                          className="rounded bg-violet-500/15 px-1.5 py-0.5 font-mono text-[10px] text-violet-300"
                        >
                          {tool}
                        </span>
                      ))}
                    </div>
                  )}
                  {msg.text}
                </div>
                <span className="mt-1 px-1 text-[10px] text-slate-500">{msg.timestamp}</span>
              </div>
            ))}
          </div>

          {/* Quick Prompt Chips */}
          <div className="mb-2.5 flex flex-wrap gap-1.5">
            {QUICK_PROMPTS.map((qp) => (
              <button
                key={qp}
                type="button"
                onClick={() => handleAskAgent(qp)}
                className="rounded-lg border border-slate-800 bg-slate-900/80 px-2.5 py-1 text-[11px] text-slate-300 transition hover:border-violet-500/50 hover:text-violet-200"
              >
                {qp}
              </button>
            ))}
          </div>

          {/* Input */}
          <form
            onSubmit={(e) => {
              e.preventDefault();
              handleAskAgent();
            }}
            className="flex gap-2"
          >
            <input
              value={chatInput}
              onChange={(e) => setChatInput(e.target.value)}
              placeholder="Hỏi AI Referee về trận đấu, OCR hoặc vi phạm..."
              className="flex-1 rounded-xl border border-slate-700 bg-slate-950 px-3.5 py-2.5 text-xs text-white outline-none focus:border-violet-500"
            />
            <button
              type="submit"
              className="inline-flex items-center justify-center rounded-xl bg-violet-500 px-3.5 text-white transition hover:bg-violet-400"
              aria-label="Gửi câu hỏi"
            >
              <Send className="h-4 w-4" />
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
