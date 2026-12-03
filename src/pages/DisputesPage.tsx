import { useState } from 'react';
import { Bot, Gavel, Scale, Send } from 'lucide-react';
import type { ActorRole, DisputeTicket, Team } from '../types/tournament';

interface DisputesPageProps {
  activeRole: ActorRole;
  teams: Team[];
  disputes: DisputeTicket[];
  onSubmitDispute: (matchId: string, teamId: string, reason: string, extraEvidence: string) => void;
  onRunAiDisputeAnalysis: (ticketId: string) => void;
  onResolveDispute: (
    ticketId: string,
    verdict: 'resolved_upheld' | 'resolved_overturned',
    note: string
  ) => void;
}

export function DisputesPage({
  activeRole,
  teams,
  disputes,
  onSubmitDispute,
  onRunAiDisputeAnalysis,
  onResolveDispute,
}: DisputesPageProps) {
  const [disputeReason, setDisputeReason] = useState(
    'Tài khoản SGP Shadow#99 đã đổi thiết bị thi đấu hợp lệ trước giờ G, đề nghị xem xét lại quyết định Disqualify.'
  );
  const [disputeExtra, setDisputeExtra] = useState(
    'Video cam góc máy thi đấu + lịch sử IP xác thực từ CyberCore Gaming.'
  );
  const [finalNote, setFinalNote] = useState(
    'Dựa trên phân tích AI và lịch sử Tracker, BTC giữ nguyên quyết định xử phạt để đảm bảo công bằng.'
  );

  return (
    <div className="mx-auto max-w-7xl space-y-6 px-4 py-10 sm:px-6">
      <div className="border-b border-slate-800 pb-5">
        <div className="inline-flex items-center gap-2 text-xs font-semibold text-amber-400">
          <Gavel className="h-4 w-4" />
          <span>Trung tâm Khiếu nại &amp; Tranh chấp</span>
        </div>
        <h1 className="mt-1 font-display text-2xl font-bold text-white sm:text-3xl">
          Tiếp nhận, Thẩm định AI &amp; Phán quyết Khiếu nại
        </h1>
        <p className="mt-1 text-sm text-slate-400">
          {activeRole === 'captain' &&
            'Gửi yêu cầu khiếu nại kèm bằng chứng bổ sung khi có tranh chấp kết quả hoặc quyết định xử phạt.'}
          {activeRole === 'ai_referee' &&
            'Thẩm định sơ bộ các yêu cầu khiếu nại và tổng hợp phân tích bằng chứng gửi Ban Tổ chức.'}
          {activeRole === 'organizer' &&
            'Xem xét báo cáo thẩm định từ Trợ lý AI và đưa ra phán quyết cuối cùng.'}
        </p>
      </div>

      {/* Captain: Create Appeal Ticket */}
      {activeRole === 'captain' && (
        <div className="glass-panel rounded-2xl p-6">
          <h2 className="font-display text-lg font-bold text-white">
            Gửi Yêu cầu Khiếu nại mới
          </h2>
          <div className="mt-4 space-y-3 text-xs">
            <div>
              <label className="mb-1 block text-slate-400">Nội dung &amp; lý do khiếu nại</label>
              <textarea
                rows={3}
                value={disputeReason}
                onChange={(e) => setDisputeReason(e.target.value)}
                className="w-full rounded-xl border border-slate-700 bg-slate-950 p-3.5 text-sm text-white outline-none focus:border-cyan-500"
              />
            </div>
            <div>
              <label className="mb-1 block text-slate-400">Minh chứng bổ sung (Link video / ảnh)</label>
              <input
                value={disputeExtra}
                onChange={(e) => setDisputeExtra(e.target.value)}
                className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3.5 py-2.5 text-sm text-white outline-none focus:border-cyan-500"
              />
            </div>
            <button
              type="button"
              onClick={() =>
                onSubmitDispute('M-SF1', teams[1]?.id ?? 'team-2', disputeReason, disputeExtra)
              }
              className="inline-flex items-center gap-2 rounded-xl bg-cyan-500 px-5 py-2.5 text-xs font-semibold text-slate-950 hover:bg-cyan-400"
            >
              <Send className="h-4 w-4" />
              Gửi yêu cầu khiếu nại
            </button>
          </div>
        </div>
      )}

      {/* Tickets List */}
      <div className="space-y-4">
        <h2 className="font-display text-lg font-bold text-white">
          Danh sách Hồ sơ Khiếu nại ({disputes.length})
        </h2>

        {disputes.length === 0 ? (
          <div className="glass-panel rounded-2xl p-8 text-center text-sm text-slate-400">
            Hiện chưa có hồ sơ khiếu nại nào trên hệ thống.
          </div>
        ) : (
          disputes.map((ticket) => (
            <div
              key={ticket.id}
              className="glass-panel space-y-3 rounded-2xl p-5 text-xs"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="font-mono text-sm font-bold text-cyan-300">
                  {ticket.id} • {ticket.teamName}
                </span>
                <span className="rounded-full bg-slate-800 px-3 py-1 text-[11px] font-semibold text-amber-300">
                  {ticket.status === 'submitted'
                    ? 'Chờ AI thẩm định'
                    : ticket.status === 'ai_analyzed'
                      ? 'Chờ BTC phán quyết'
                      : ticket.status === 'resolved_upheld'
                        ? 'Đã phán quyết: Giữ nguyên xử phạt'
                        : 'Đã phán quyết: Chấp nhận khiếu nại'}
                </span>
              </div>

              <p className="text-sm text-slate-200">{ticket.reason}</p>
              <div className="text-slate-400">
                Minh chứng đính kèm: <span className="text-slate-200">{ticket.extraEvidence}</span>
              </div>

              {activeRole === 'ai_referee' && ticket.status === 'submitted' && (
                <button
                  type="button"
                  onClick={() => onRunAiDisputeAnalysis(ticket.id)}
                  className="inline-flex items-center gap-2 rounded-xl bg-violet-500 px-4 py-2.5 font-semibold text-white hover:bg-violet-400"
                >
                  <Bot className="h-4 w-4" />
                  Chạy Thẩm định sơ bộ bằng AI
                </button>
              )}

              {ticket.status !== 'submitted' && (
                <div className="rounded-xl border border-violet-500/30 bg-violet-500/10 p-4 text-slate-200">
                  <div className="mb-1 flex items-center gap-1.5 font-semibold text-violet-300">
                    <Scale className="h-4 w-4" /> Kết quả Thẩm định sơ bộ từ AI:
                  </div>
                  <p className="leading-relaxed text-slate-300">{ticket.aiPreliminaryReport}</p>
                </div>
              )}

              {activeRole === 'organizer' && ticket.status === 'ai_analyzed' && (
                <div className="space-y-3 border-t border-slate-800 pt-4">
                  <input
                    value={finalNote}
                    onChange={(e) => setFinalNote(e.target.value)}
                    className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3.5 py-2.5 text-sm text-white outline-none"
                  />
                  <div className="flex flex-wrap gap-2.5">
                    <button
                      type="button"
                      onClick={() =>
                        onResolveDispute(ticket.id, 'resolved_upheld', finalNote)
                      }
                      className="rounded-xl bg-amber-500 px-4 py-2.5 font-semibold text-slate-950 hover:bg-amber-400"
                    >
                      Phán quyết: Giữ nguyên xử phạt
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        onResolveDispute(
                          ticket.id,
                          'resolved_overturned',
                          'BTC chấp nhận khiếu nại và cho phép đấu lại.'
                        )
                      }
                      className="rounded-xl border border-emerald-500/40 bg-emerald-500/15 px-4 py-2.5 font-semibold text-emerald-300 hover:bg-emerald-500/25"
                    >
                      Phán quyết: Chấp nhận khiếu nại
                    </button>
                  </div>
                </div>
              )}

              {(ticket.status === 'resolved_upheld' ||
                ticket.status === 'resolved_overturned') && (
                <div className="rounded-xl border border-emerald-500/30 bg-emerald-500/10 p-3 text-emerald-300">
                  Phán quyết cuối cùng của Ban Tổ chức: {ticket.finalVerdictNote}
                </div>
              )}
            </div>
          ))
        )}
      </div>
    </div>
  );
}
