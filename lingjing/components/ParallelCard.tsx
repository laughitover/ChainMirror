import type { ParallelAnalysis } from "@/lib/analyzers/parallel";

interface Props {
  data: ParallelAnalysis;
}

function formatUSD(n: number): string {
  if (Math.abs(n) >= 1000000) return `$${(n / 1000000).toFixed(2)}M`;
  if (Math.abs(n) >= 1000) return `$${(n / 1000).toFixed(1)}K`;
  return `$${n.toFixed(0)}`;
}

export function ParallelCard({ data }: Props) {
  const { largestMissed, topMoments, totalMissedUSD, consolation, narrative } = data;

  return (
    <div className="bg-mystic-blue rounded-3xl p-8 lg:p-10 shadow-2xl border border-blue-700/40 text-white relative overflow-hidden">
      <div className="absolute bottom-0 right-0 w-64 h-64 bg-blue-400/10 blur-3xl rounded-full translate-y-1/2 translate-x-1/2 pointer-events-none" />

      <div className="flex items-center justify-between mb-6">
        <span className="text-xs tracking-[0.3em] text-blue-200 uppercase">忆境 · 后悔镜</span>
        <span className="text-xs text-blue-300/70">如果当时...</span>
      </div>

      <h2 className="font-serif-zh text-3xl font-bold mb-2">年度最痛瞬间</h2>
      <p className="text-sm text-blue-200/60 mb-6">如果当初没卖,今天值多少钱</p>

      {/* 最痛 */}
      {largestMissed && (
        <div className="bg-blue-950/60 border border-amber-300/30 rounded-2xl p-6 mb-6">
          <div className="text-[10px] tracking-[0.3em] text-amber-200 uppercase mb-2">最痛一笔</div>
          <div className="flex items-baseline gap-3 mb-3">
            <span className="text-4xl font-semibold text-amber-300">{formatUSD(largestMissed.missedGainUSD)}</span>
            <span className="text-sm text-blue-200/60">{largestMissed.date}</span>
          </div>
          <p className="text-sm text-blue-100/80">{largestMissed.description} · {largestMissed.asset}</p>
        </div>
      )}

      {/* Top 3 */}
      {topMoments.length > 1 && (
        <div className="mb-6">
          <div className="text-xs text-blue-300/70 mb-3">其他最痛瞬间</div>
          <div className="space-y-2">
            {topMoments.slice(1).map((m, i) => (
              <div key={i} className="flex justify-between items-center text-sm py-2 border-b border-blue-900/40 last:border-0">
                <div>
                  <span className="text-blue-100">{m.asset}</span>
                  <span className="text-blue-300/50 ml-2 text-xs">{m.date}</span>
                </div>
                <span className="text-amber-300/80 font-mono">{formatUSD(m.missedGainUSD)}</span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* 安慰模式 */}
      <div className="bg-teal-900/30 border border-teal-400/30 rounded-2xl p-5 mb-5">
        <div className="text-[10px] tracking-[0.3em] text-teal-300 uppercase mb-3">📿 自我安慰模式</div>
        <div className="grid grid-cols-3 gap-3 text-center">
          <div>
            <div className="text-xs text-teal-200/70">避开 rug</div>
            <div className="text-xl font-semibold text-teal-200 mt-1">{consolation.rugAvoided}</div>
            <div className="text-[10px] text-teal-300/50">个</div>
          </div>
          <div>
            <div className="text-xs text-teal-200/70">省下 gas</div>
            <div className="text-xl font-semibold text-teal-200 mt-1">${consolation.gasSaved}</div>
          </div>
          <div>
            <div className="text-xs text-teal-200/70">挽回估值</div>
            <div className="text-xl font-semibold text-teal-200 mt-1">{formatUSD(consolation.consolationUSD)}</div>
          </div>
        </div>
      </div>

      {/* 判词 */}
      <div className="bg-blue-950/60 rounded-2xl p-5 border border-amber-300/30">
        <div className="text-[10px] tracking-[0.3em] text-amber-200 uppercase mb-2">忆境判词</div>
        <p className="verdict-text text-base leading-relaxed text-white">{narrative}</p>
      </div>
    </div>
  );
}
