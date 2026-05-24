import type { ChainProfile, Transaction } from "../chain-data/interface";
import { callLLM } from "../llm";

export interface ParallelMoment {
  hash: string;
  date: string;
  asset: string;
  description: string;
  missedGainUSD: number;
}

export interface ParallelAnalysis {
  largestMissed: ParallelMoment | null;
  topMoments: ParallelMoment[];
  totalMissedUSD: number;
  consolation: {
    rugAvoided: number;
    gasSaved: number;
    consolationUSD: number;
  };
  narrative: string;
}

function formatDate(ts: number): string {
  const d = new Date(ts);
  return `${d.getFullYear()}.${String(d.getMonth() + 1).padStart(2, "0")}.${String(d.getDate()).padStart(2, "0")}`;
}

export async function analyzeParallel(p: ChainProfile): Promise<ParallelAnalysis> {
  const moments: ParallelMoment[] = p.paintfulMoments.map(tx => ({
    hash: tx.hash,
    date: formatDate(tx.timestamp),
    asset: tx.asset,
    description: `卖出 ${tx.asset} 后的反弹`,
    missedGainUSD: tx.valueUSD,
  }));

  const largestMissed = moments.length > 0
    ? moments.reduce((max, m) => m.missedGainUSD > max.missedGainUSD ? m : max)
    : null;

  const totalMissed = moments.reduce((sum, m) => sum + m.missedGainUSD, 0);

  // 自我安慰模式
  const rugAvoided = Math.round(p.airdropCount * 0.05); // 假设 5% 是 rug
  const gasSaved = Math.round((1000 - p.txCount) > 0 ? (1000 - p.txCount) * 8 : 200);
  const consolationUSD = rugAvoided * 8000 + gasSaved;

  const prompt = `链上数据:
- 年度最痛交易:卖飞 ${largestMissed?.asset || "ETH"} ${largestMissed?.missedGainUSD || 0} 美元
- 累计错过:$${totalMissed}
- 已实现盈亏:$${p.realizedPnLUSD}
- 持仓 ${p.uniqueAssetCount} 种币

请用 2-3 句话写一段「忆境判词」,基调是:让用户既心痛(直面错过)又被接住(意识到不是只有损失)。
要求:
1. 第一句直接指出最痛的那笔(用具体数字)
2. 第二句指出"换个角度看,你也避开了什么"
3. 第三句给一个温柔但锐利的总结
4. 不要"建议"、不要"未来",只谈"过去和当下"

只返回判词本身。`;

  const narrative = await callLLM(prompt);

  return {
    largestMissed,
    topMoments: moments.slice(0, 3),
    totalMissedUSD: totalMissed,
    consolation: {
      rugAvoided,
      gasSaved,
      consolationUSD,
    },
    narrative,
  };
}
