import type { DestinyAnalysis } from "@/lib/analyzers/destiny";

interface Props {
  data: DestinyAnalysis;
  address: string;
}

export function DestinyCard({ data, address }: Props) {
  const { primary, secondary, narrative, metrics } = data;
  const short = `${address.slice(0, 6)}...${address.slice(-4)}`;

  return (
    <div className="bg-mystic-purple rounded-3xl p-8 lg:p-10 shadow-2xl border border-purple-700/40 text-white relative overflow-hidden">
      {/* 装饰 */}
      <div className="absolute top-0 right-0 w-64 h-64 bg-purple-400/10 blur-3xl rounded-full -translate-y-1/2 translate-x-1/2 pointer-events-none" />

      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <span className="text-xs tracking-[0.3em] text-purple-200 uppercase">命境 · 玄学镜</span>
        <span className="font-mono text-xs text-purple-300/70">{short}</span>
      </div>

      {/* 主命格 */}
      <div className="text-center mb-8">
        <div className="text-7xl font-serif-zh font-light text-amber-200 mb-2 select-none">
          {primary.symbol}
        </div>
        <h2 className="font-serif-zh text-3xl font-bold mb-2 tracking-wide">
          {primary.name} · {secondary[0]?.name}
        </h2>
        <p className="text-xs tracking-widest text-purple-300/80 uppercase">
          {primary.englishName.toUpperCase()}
        </p>
      </div>

      {/* 命盘八角(SVG) */}
      <div className="flex justify-center mb-8">
        <svg width="220" height="220" viewBox="0 0 220 220">
          <circle cx="110" cy="110" r="80" fill="none" stroke="#FCD34D" strokeWidth="0.6" opacity="0.3" />
          <circle cx="110" cy="110" r="55" fill="none" stroke="#FCD34D" strokeWidth="0.4" strokeDasharray="2,3" opacity="0.4" />
          {/* 8 方位点 */}
          {[
            { x: 110, y: 30, label: "深夜" },
            { x: 167, y: 53, label: "追高" },
            { x: 190, y: 110, label: "海王" },
            { x: 167, y: 167, label: "割肉" },
            { x: 110, y: 190, label: "死扛" },
            { x: 53, y: 167, label: "All in" },
            { x: 30, y: 110, label: "套利" },
            { x: 53, y: 53, label: "FOMO" },
          ].map((pt, i) => (
            <g key={i}>
              <circle cx={pt.x} cy={pt.y} r="3" fill="#FCD34D" />
              <text
                x={pt.x}
                y={pt.y + (pt.y < 110 ? -8 : pt.y > 110 ? 16 : 4)}
                textAnchor="middle"
                fontSize="9"
                fill="#E9D5FF"
                opacity="0.7"
              >
                {pt.label}
              </text>
            </g>
          ))}
          {/* 中心命字 */}
          <text x="110" y="118" textAnchor="middle" fontSize="36" fill="#FCD34D" fontFamily="serif" fontWeight="300">
            {primary.symbol}
          </text>
        </svg>
      </div>

      {/* 数据指标 */}
      <div className="grid grid-cols-2 gap-3 mb-6">
        {metrics.map((m, i) => (
          <div key={i} className="bg-purple-950/40 rounded-xl p-4 border border-purple-700/30">
            <div className="text-[10px] text-purple-300/70 uppercase tracking-wider">{m.label}</div>
            <div className="text-2xl font-semibold text-white mt-1">{m.value}</div>
            <div className="text-xs text-purple-200/60 mt-0.5">{m.sub}</div>
          </div>
        ))}
      </div>

      {/* 命格判词 */}
      <div className="bg-purple-950/50 border border-amber-300/30 rounded-2xl p-5">
        <div className="text-[10px] tracking-[0.3em] text-amber-200 uppercase mb-2">命格判词</div>
        <p className="verdict-text text-lg text-white leading-relaxed">「{primary.verdict}」</p>
        <div className="mt-3 pt-3 border-t border-purple-700/30">
          <p className="text-sm text-purple-100/90 leading-relaxed">{narrative}</p>
        </div>
      </div>

      {/* 次命格 */}
      {secondary.length > 0 && (
        <div className="mt-5 flex items-center gap-2 text-xs text-purple-300/70">
          <span>次命格:</span>
          {secondary.slice(0, 2).map((s, i) => (
            <span key={i} className="px-2 py-0.5 rounded-full bg-purple-950/60 border border-purple-700/40">
              {s.name} · {s.score}
            </span>
          ))}
        </div>
      )}
    </div>
  );
}
