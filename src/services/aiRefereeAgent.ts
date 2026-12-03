import type { DisputeTicket, Match, Team } from '../types/tournament';

export interface AgentStepLog {
  id: string;
  tool: string;
  detail: string;
  status: 'done' | 'warning' | 'running';
  durationMs: number;
}

export interface AgentChatMessage {
  id: string;
  sender: 'agent' | 'user';
  text: string;
  timestamp: string;
  toolsUsed?: string[];
}

export function buildAgentVerificationSteps(match: Match): AgentStepLog[] {
  const ev = match.evidence;
  if (!ev) return [];

  const anomaly = ev.trackerCheck.anomalyDetected;

  return [
    {
      id: 'step-hash',
      tool: 'AntiTamper.verifyHash()',
      detail: `Kiểm tra metadata & hash ${ev.ocrResult.imageHash} — tệp ${ev.fileName} nguyên vẹn.`,
      status: 'done',
      durationMs: 420,
    },
    {
      id: 'step-ocr',
      tool: 'VisionOCR.extractScoreboard()',
      detail: `Trích xuất tỷ số ${ev.ocrResult.extractedScoreA} - ${ev.ocrResult.extractedScoreB}, MVP ${ev.ocrResult.mvpPlayer} (${ev.ocrResult.mvpKda}), độ tin cậy ${ev.ocrResult.confidence}%.`,
      status: 'done',
      durationMs: 2850,
    },
    {
      id: 'step-tracker',
      tool: 'TrackerAPI.crossCheckRoster()',
      detail: ev.trackerCheck.reason ?? 'Đối soát rank & lịch sử đấu in-game.',
      status: anomaly ? 'warning' : 'done',
      durationMs: 1940,
    },
    {
      id: 'step-verdict',
      tool: 'RefereePolicy.recommend()',
      detail: anomaly
        ? `Phát hiện bất thường ở ${ev.trackerCheck.flaggedPlayer}. Xuất đề xuất DISQUALIFY gửi Trọng tài con người Confirm.`
        : 'Dữ liệu đồng nhất 100%. Tự động phê duyệt kết quả và đồng bộ lên Sơ đồ nhánh đấu.',
      status: anomaly ? 'warning' : 'done',
      durationMs: 310,
    },
  ];
}

export function queryAiRefereeAgent(
  prompt: string,
  context: {
    match?: Match;
    teams: Team[];
    disputes: DisputeTicket[];
  }
): AgentChatMessage {
  const q = prompt.toLowerCase();
  const { match, teams, disputes } = context;
  const now = new Date().toLocaleTimeString('vi-VN', {
    hour: '2-digit',
    minute: '2-digit',
  });

  const getTeamName = (id: string | null) =>
    teams.find((t) => t.id === id)?.name ?? 'Chưa xác định';

  if (!match || !match.evidence) {
    return {
      id: `msg-${Date.now()}`,
      sender: 'agent',
      timestamp: now,
      toolsUsed: ['MatchStore.inspect()'],
      text: 'Hiện chưa có minh chứng nào được nộp cho trận đấu đang chọn. Khi Đội trưởng tải lên ảnh bảng điểm hoặc tệp replay, tôi sẽ tự động chạy OCR và đối soát Tracker.',
    };
  }

  const ev = match.evidence;
  const teamA = getTeamName(match.teamAId);
  const teamB = getTeamName(match.teamBId);

  if (q.includes('disqualify') || q.includes('vi phạm') || q.includes('tại sao') || q.includes('gian lận')) {
    if (ev.trackerCheck.anomalyDetected) {
      return {
        id: `msg-${Date.now()}`,
        sender: 'agent',
        timestamp: now,
        toolsUsed: ['TrackerAPI.crossCheckRoster()', 'IntegrityEngine.score()'],
        text: `Phát hiện vi phạm tại trận ${match.round} (${teamA} vs ${teamB}):\n• Tuyển thủ bị gắn cờ: ${ev.trackerCheck.flaggedPlayer}\n• Chi tiết: ${ev.trackerCheck.reason}\n• Khuyến nghị: Đề xuất DISQUALIFY và chuyển Trọng tài con người (Human Referee) nhấn Confirm trước khi thi hành.`,
      };
    }
    return {
      id: `msg-${Date.now()}`,
      sender: 'agent',
      timestamp: now,
      toolsUsed: ['TrackerAPI.crossCheckRoster()'],
      text: `Trận ${match.round} (${teamA} vs ${teamB}) không có dấu hiệu vi phạm. Tất cả chỉ số Tracker đều khớp với hồ sơ đăng ký.`,
    };
  }

  if (q.includes('ocr') || q.includes('tỷ số') || q.includes('hash') || q.includes('ảnh')) {
    return {
      id: `msg-${Date.now()}`,
      sender: 'agent',
      timestamp: now,
      toolsUsed: ['VisionOCR.extractScoreboard()', 'AntiTamper.verifyHash()'],
      text: `Kết quả OCR cho tệp ${ev.fileName}:\n• Tỷ số trích xuất: ${teamA} ${ev.ocrResult.extractedScoreA} - ${ev.ocrResult.extractedScoreB} ${teamB}\n• MVP: ${ev.ocrResult.mvpPlayer} (KDA ${ev.ocrResult.mvpKda})\n• Độ tin cậy OCR: ${ev.ocrResult.confidence}% (${ev.ocrResult.processingTimeSec}s)\n• Hash chống giả mạo: ${ev.ocrResult.imageHash}`,
    };
  }

  if (q.includes('khiếu nại') || q.includes('dispute') || q.includes('appeal')) {
    if (disputes.length === 0) {
      return {
        id: `msg-${Date.now()}`,
        sender: 'agent',
        timestamp: now,
        toolsUsed: ['DisputeStore.list()'],
        text: 'Hiện chưa có vé khiếu nại nào liên quan đến giải đấu này.',
      };
    }
    const latest = disputes[0];
    return {
      id: `msg-${Date.now()}`,
      sender: 'agent',
      timestamp: now,
      toolsUsed: ['DisputeStore.list()', 'EvidenceAnalyzer.summarize()'],
      text: `Hồ sơ khiếu nại mới nhất (${latest.id} — ${latest.teamName}):\n• Trạng thái: ${latest.status}\n• Lý do: ${latest.reason}\n• Đánh giá AI: ${latest.aiPreliminaryReport || 'Chờ chạy thẩm định sơ bộ.'}`,
    };
  }

  return {
    id: `msg-${Date.now()}`,
    sender: 'agent',
    timestamp: now,
    toolsUsed: ['RefereeAgent.summarize()'],
    text: `Tôi đang giám sát trận ${match.round} (${teamA} vs ${teamB}). Minh chứng ${ev.fileName} đạt độ tin cậy OCR ${ev.ocrResult.confidence}%. Trạng thái Tracker: ${
      ev.trackerCheck.anomalyDetected
        ? `Cảnh báo vi phạm (${ev.trackerCheck.flaggedPlayer}) — cần Trọng tài con người Confirm.`
        : 'Hợp lệ 100%, sẵn sàng cập nhật nhánh đấu.'
    }`,
  };
}
