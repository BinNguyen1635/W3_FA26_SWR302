import { Bot, Eye, GitBranch, Radio, ShieldCheck, Users, Wallet } from 'lucide-react';

export function CoreFeaturesGrid() {
  const actors = [
    {
      icon: ShieldCheck,
      title: 'Ban Tổ chức / Trọng tài',
      color: 'text-amber-300 bg-amber-500/15 border-amber-500/30',
      items: [
        'Khởi tạo giải, cấu hình thể thức & quỹ thưởng',
        'Duyệt hồ sơ đội & xác nhận lệ phí thi đấu',
        'Xác nhận (Confirm) đề xuất Disqualify từ AI',
        'Phán quyết khiếu nại & giải ngân tiền thưởng',
      ],
    },
    {
      icon: Users,
      title: 'Đội trưởng / Vận động viên',
      color: 'text-cyan-300 bg-cyan-500/15 border-cyan-500/30',
      items: [
        'Quản lý đội hình (Chính thức, Dự bị, HLV)',
        'Đăng ký giải & thanh toán lệ phí trực tuyến',
        'Nhận Lobby ID/Pass & nộp ảnh/replay kết quả',
        'Gửi Appeal Ticket khiếu nại & nhận thưởng',
      ],
    },
    {
      icon: Bot,
      title: 'Trợ lý Trọng tài AI',
      color: 'text-violet-300 bg-violet-500/15 border-violet-500/30',
      items: [
        'OCR/Computer Vision trích xuất bảng điểm (5–10s)',
        'Đối soát Tracker in-game (Rank, lịch sử, KDA)',
        'Phát hiện gian lận & xuất đề xuất Disqualify',
        'Thẩm định sơ bộ khiếu nại hỗ trợ Ban Tổ chức',
      ],
    },
    {
      icon: Eye,
      title: 'Khán giả / Cộng đồng',
      color: 'text-emerald-300 bg-emerald-500/15 border-emerald-500/30',
      items: [
        'Tra cứu lịch thi đấu & sơ đồ nhánh đấu',
        'Theo dõi bảng xếp hạng cập nhật real-time (<1s)',
        'Xem thông số MVP, KDA & điểm uy tín tuyển thủ',
        'Theo dõi Livestream qua Broadcast Overlay API',
      ],
    },
  ];

  const pillars = [
    {
      icon: GitBranch,
      title: 'Auto-Bracket & Lobby',
      desc: 'Hỗ trợ Single/Double Elimination, Round Robin, Swiss. Tự động bốc thăm & cấp phòng thi đấu.',
    },
    {
      icon: Wallet,
      title: 'Lệ phí & Quỹ thưởng',
      desc: 'Thanh toán trực tuyến, tự động tính cơ cấu giải thưởng và giải ngân minh bạch sau chung kết.',
    },
    {
      icon: Radio,
      title: 'Broadcast Overlay API',
      desc: 'Luồng dữ liệu đồ họa trực tiếp cho Caster/Streamer chèn nhánh đấu và stats lên sóng.',
    },
  ];

  return (
    <section id="features" className="mx-auto max-w-7xl px-4 py-14 sm:px-6">
      <div className="mb-8 flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <span className="font-mono text-xs font-semibold uppercase tracking-wider text-cyan-400">
            Hệ sinh thái giải đấu
          </span>
          <h2 className="mt-1 font-display text-2xl font-bold text-white sm:text-3xl">
            Tính năng &amp; Vai trò trong Giải đấu
          </h2>
        </div>
        <p className="max-w-xl text-sm text-slate-400">
          Kết nối mượt mà giữa Ban Tổ chức, Đội trưởng, Khán giả và Trợ lý Trọng tài AI trên cùng một nền tảng.
        </p>
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        {actors.map((actor) => {
          const Icon = actor.icon;
          return (
            <div
              key={actor.title}
              className="glass-panel flex flex-col rounded-2xl p-5 transition hover:border-slate-700"
            >
              <div className="mb-3 flex items-center gap-3">
                <div className={`flex h-9 w-9 items-center justify-center rounded-xl border ${actor.color}`}>
                  <Icon className="h-4.5 w-4.5" />
                </div>
                <h3 className="font-display text-sm font-bold text-white">{actor.title}</h3>
              </div>
              <ul className="space-y-2 text-xs leading-relaxed text-slate-300">
                {actor.items.map((item) => (
                  <li key={item} className="flex items-start gap-2">
                    <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-cyan-400/70" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>
          );
        })}
      </div>

      <div className="mt-5 grid gap-4 md:grid-cols-3">
        {pillars.map((p) => {
          const Icon = p.icon;
          return (
            <div
              key={p.title}
              className="flex items-start gap-3.5 rounded-2xl border border-slate-800/80 bg-slate-900/40 p-4"
            >
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-cyan-500/10 text-cyan-400">
                <Icon className="h-5 w-5" />
              </div>
              <div>
                <h4 className="font-display text-sm font-bold text-white">{p.title}</h4>
                <p className="mt-1 text-xs leading-relaxed text-slate-400">{p.desc}</p>
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}
