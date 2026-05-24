import type { ChainProfile } from "../chain-data/interface";
import { rankDestinies } from "../destinies";
import { matchRelationship } from "../relationships";
import { getChainDataProvider } from "../chain-data/mock";
import { callLLM } from "../llm";

export interface PairingResult {
  scores: {
    overall: number;
    destinyAlignment: number;
    riskAlignment: number;
    rhythmAlignment: number;
    holdingOverlap: number;
    timeOverlap: number;
  };
  relationship: {
    typeName: string;
    typeEnglish: string;
    verdict: string;
  };
  narrative: string;
  destinyA: string;
  destinyB: string;
}

function calcRiskAlignment(a: ChainProfile, b: ChainProfile): number {
  // 风险偏好相似度
  const riskA = a.liquidationCount * 10 + a.fomoBuyCount + (1 - a.lossNotStopRatio) * 30;
  const riskB = b.liquidationCount * 10 + b.fomoBuyCount + (1 - b.lossNotStopRatio) * 30;
  const diff = Math.abs(riskA - riskB);
  return Math.max(0, Math.round(100 - diff));
}

function calcRhythmAlignment(a: ChainProfile, b: ChainProfile): number {
  // 持仓周期相近
  const ratio = Math.min(a.avgHoldingDays, b.avgHoldingDays) / Math.max(a.avgHoldingDays, b.avgHoldingDays);
  return Math.round(ratio * 100);
}

function calcHoldingOverlap(a: ChainProfile, b: ChainProfile): number {
  const setA = new Set(a.topHoldings.map(h => h.symbol));
  const setB = new Set(b.topHoldings.map(h => h.symbol));
  const intersect = Array.from(setA).filter(x => setB.has(x)).length;
  const union = new Set(Array.from(setA).concat(Array.from(setB))).size;
  return union > 0 ? Math.round((intersect / union) * 100) : 0;
}

function calcTimeOverlap(a: ChainProfile, b: ChainProfile): number {
  // 时段重叠 — 24 小时分布的余弦相似度
  let dot = 0, na = 0, nb = 0;
  for (let i = 0; i < 24; i++) {
    dot += a.hourlyDistribution[i] * b.hourlyDistribution[i];
    na += a.hourlyDistribution[i] ** 2;
    nb += b.hourlyDistribution[i] ** 2;
  }
  return Math.round(dot / (Math.sqrt(na) * Math.sqrt(nb)) * 100);
}

export async function analyzePairing(addressA: string, addressB: string): Promise<PairingResult> {
  const provider = getChainDataProvider();
  const [profileA, profileB] = await Promise.all([
    provider.getProfile(addressA),
    provider.getProfile(addressB),
  ]);

  const dA = rankDestinies(profileA, 1)[0];
  const dB = rankDestinies(profileB, 1)[0];
  const rel = matchRelationship(dA.id, dB.id);

  const riskAlignment = calcRiskAlignment(profileA, profileB);
  const rhythmAlignment = calcRhythmAlignment(profileA, profileB);
  const holdingOverlap = calcHoldingOverlap(profileA, profileB);
  const timeOverlap = calcTimeOverlap(profileA, profileB);

  // 综合契合度:整合关系类型分数 + 5 维度
  const overall = rel.type
    ? rel.score
    : Math.round(
        (riskAlignment * 0.2) +
        (rhythmAlignment * 0.2) +
        (holdingOverlap * 0.2) +
        (timeOverlap * 0.2) +
        ((dA.id === dB.id ? 80 : 50) * 0.2)
      );

  // 让 LLM 写判词
  const prompt = `两个链上钱包配对:
A:${dA.name}(${dA.englishName}),${profileA.avgHoldingDays.toFixed(0)} 天平均持仓
B:${dB.name}(${dB.englishName}),${profileB.avgHoldingDays.toFixed(0)} 天平均持仓
关系类型:${rel.type?.name || "通用类型"}
契合度:${overall}
风险偏好相似度:${riskAlignment}
节奏相似度:${rhythmAlignment}
持仓重合度:${holdingOverlap}
活跃时段重合度:${timeOverlap}

请用 2-3 句话写一段「缘境判词」。
要求:
1. 第一句给出关系本质(像算命师下定论)
2. 第二句揭示这关系的「张力点」(哪里互补,哪里冲突)
3. 第三句给一个总结性的金句
4. 不要"建议",只谈"是什么"
5. 文风:有诗意,带一点宿命感

只返回判词本身。`;

  const narrative = await callLLM(prompt);

  return {
    scores: {
      overall,
      destinyAlignment: dA.id === dB.id ? 90 : 60,
      riskAlignment,
      rhythmAlignment,
      holdingOverlap,
      timeOverlap,
    },
    relationship: {
      typeName: rel.type?.name || "通用类型",
      typeEnglish: rel.type?.english || "Generic",
      verdict: rel.verdict,
    },
    narrative,
    destinyA: dA.name,
    destinyB: dB.name,
  };
}
