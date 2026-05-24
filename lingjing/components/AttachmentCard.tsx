import type { AttachmentAnalysis } from "@/lib/analyzers/attachment";

interface Props {
  data: AttachmentAnalysis;
}

export function AttachmentCard({ data }: Props) {
  const { type, label, scoreDistribution, insights, narrative, improvementPath } = data;

  const colors: Record<typeof type, { bg: string; accent: string; text: string }> = {
    anxious: { bg: "bg-mystic-rose", accent: "border-rose-400/40", text: "text-rose-200" },
    avoidant: { bg: "bg-mystic-blue", accent: "border-blue-400/40", text: "text-blue-200" },
    secure: { bg: "bg-gradient-to-br from-teal-900 to-teal-700", accent: "border-teal-400/40", text: "text-teal-200" },
    disorganized: { bg: "bg-gradient-to-br from-stone-900 to-stone-700", accent: "border-stone-400/40", text: "text-stone-200" },
  };
  const c = colors[type];

  return (
    <div className={`${c.bg} rounded-3xl p-8 lg:p-10 shadow-2xl border ${c.accent} text-white relative overflow-hidden`}>
      <div className="absolute top-0 left-0 w-64 h-64 bg-rose-400/10 blur-3xl rounded-full -translate-y-1/2 -translate-x-1/2 pointer-events-none" />

      <div className="flex items-center justify-between mb-6">
        <span className="text-xs tracking-[0.3em] uppercase opacity-80">心境 · 心理镜</span>
        <span className={`text-xs px-3 py-1 rounded-full bg-black/30 ${c.text} border ${c.accent}`}>
          {label}
        </span>
      </div>

      <h2 className="font-serif-zh text-3xl font-bold mb-2">你和钱的关系</h2>
      <p className="text-sm opacity-70 mb-6">三种依恋模式 · 你最强的是哪种?</p>

      {/* 评分条 */}
      <div className="space-y-3 mb-6">
        {scoreDistribution.map((s, i) => (
          <div key={i}>
            <div className="flex justify-between mb-1.5">
              <span className="text-sm">{s.name}</span>
              <span className="text-sm font-semibold">{s.value}</span>
            </div>
            <div className="h-2 bg-black/30 rounded-full overflow-hidden">
              <div
                className="h-full bg-gradient-to-r from-rose-400 to-amber-300 rounded-full transition-all"
                style={{ width: `${s.value}%` }}
              />
            </div>
          </div>
        ))}
      </div>

      {/* 洞察 */}
      <div className="space-y-2 mb-6">
        {insights.map((insight, i) => (
          <div key={i} className="flex gap-2 text-sm leading-relaxed">
            <span className="text-amber-300 shrink-0">·</span>
            <span className="opacity-95">{insight}</span>
          </div>
        ))}
      </div>

      {/* 心境判词 */}
      <div className="bg-black/40 rounded-2xl p-5 mb-4 border border-amber-300/30">
        <div className="text-[10px] tracking-[0.3em] text-amber-200 uppercase mb-2">心境诊断</div>
        <p className="text-base leading-relaxed">{narrative}</p>
      </div>

      {improvementPath && (
        <div className="text-xs opacity-70 italic flex items-start gap-2">
          <span>💡</span>
          <span>{improvementPath}</span>
        </div>
      )}
    </div>
  );
}
