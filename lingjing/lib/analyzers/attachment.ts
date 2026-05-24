import type { ChainProfile } from "../chain-data/interface";
import { callLLM } from "../llm";

export interface AttachmentAnalysis {
  type: "anxious" | "avoidant" | "secure" | "disorganized";
  label: string;
  scoreDistribution: { name: string; value: number }[];
  insights: string[];
  narrative: string;
  improvementPath: string;
}

const TYPE_LABELS: Record<AttachmentAnalysis["type"], string> = {
  anxious: "焦虑型 · 怕错过",
  avoidant: "回避型 · 怕受伤",
  secure: "安全型 · 知进退",
  disorganized: "矛盾型 · 想要又害怕",
};

function classifyAttachment(p: ChainProfile): AttachmentAnalysis["type"] {
  const anxiousScore = p.fomoBuyCount * 1.5 + p.lossNotStopRatio * 60 + p.nightTxRatio * 20;
  const avoidantScore = (p.uniqueAssetCount > 30 ? 50 : 0) + (p.avgHoldingDays < 5 ? 40 : 0) + p.liquidationCount * 5;
  const secureScore = (p.lossNotStopRatio < 0.2 ? 40 : 0) +
                      (p.avgHoldingDays > 30 && p.avgHoldingDays < 365 ? 30 : 0) +
                      (p.fomoBuyCount < 5 ? 20 : 0) +
                      (p.liquidationCount === 0 ? 20 : 0);

  const max = Math.max(anxiousScore, avoidantScore, secureScore);
  if (max < 30) return "disorganized";
  if (max === secureScore) return "secure";
  if (max === anxiousScore && avoidantScore > 40) return "disorganized";
  if (max === anxiousScore) return "anxious";
  return "avoidant";
}

export async function analyzeAttachment(p: ChainProfile): Promise<AttachmentAnalysis> {
  const type = classifyAttachment(p);

  const anxiousScore = Math.min(100, p.fomoBuyCount * 2 + p.lossNotStopRatio * 60);
  const avoidantScore = Math.min(100, (p.uniqueAssetCount > 30 ? 50 : 0) + (p.avgHoldingDays < 5 ? 40 : 0));
  const secureScore = Math.min(100, (1 - p.lossNotStopRatio) * 40 + Math.min(p.avgHoldingDays / 5, 40) + (p.fomoBuyCount < 5 ? 20 : 0));

  const scoreDistribution = [
    { name: "焦虑型", value: Math.round(anxiousScore) },
    { name: "回避型", value: Math.round(avoidantScore) },
    { name: "安全型", value: Math.round(secureScore) },
  ];

  const insights: string[] = [];
  if (p.fomoBuyCount > 20) insights.push(`你追高了 ${p.fomoBuyCount} 次,这不是巧合,是模式。`);
  if (p.lossNotStopRatio > 0.7) insights.push(`你 ${(p.lossNotStopRatio * 100).toFixed(0)}% 的亏损单都没止损 — 你和钱的关系,是不愿承认错。`);
  if (p.avgHoldingDays < 3) insights.push(`平均持仓不到 3 天 — 你不是在投资,你在反复确认自己被爱。`);
  if (p.liquidationCount >= 3) insights.push(`合约爆仓 ${p.liquidationCount} 次 — 你不是要赢,你要的是失重感。`);
  if (p.uniqueAssetCount > 50) insights.push(`持仓 ${p.uniqueAssetCount} 种币 — 都喜欢一点,等于都不爱。`);
  if (insights.length === 0) {
    insights.push("链上的你比想象中更稳。这是少有的,不是无聊,是难得。");
  }

  const prompt = `链上行为分析:
- 依恋类型分类:${TYPE_LABELS[type]}
- 焦虑分:${anxiousScore.toFixed(0)} / 回避分:${avoidantScore.toFixed(0)} / 安全分:${secureScore.toFixed(0)}
- 追高 ${p.fomoBuyCount} 次,亏损不止损比例 ${(p.lossNotStopRatio * 100).toFixed(0)}%,平均持仓 ${p.avgHoldingDays.toFixed(0)} 天
- 持仓 ${p.uniqueAssetCount} 种币,合约爆仓 ${p.liquidationCount} 次

请生成两段输出,严格按格式:
[NARRATIVE]
(2-3 句心理诊断,把"链上行为"和"依恋模式"对应起来,要扎心但不冒犯,文风像一个懂你的心理治疗师)
[/NARRATIVE]
[IMPROVEMENT]
(1 句具体建议,不要空话,要可操作)
[/IMPROVEMENT]

不要任何其他内容。`;

  const text = await callLLM(prompt);
  const nMatch = text.match(/\[NARRATIVE\]([\s\S]*?)\[\/NARRATIVE\]/);
  const iMatch = text.match(/\[IMPROVEMENT\]([\s\S]*?)\[\/IMPROVEMENT\]/);

  return {
    type,
    label: TYPE_LABELS[type],
    scoreDistribution,
    insights,
    narrative: (nMatch?.[1] || text).trim(),
    improvementPath: (iMatch?.[1] || "").trim() || "下次想下单时,先离开屏幕 5 分钟。",
  };
}
