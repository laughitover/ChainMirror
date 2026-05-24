import type { ChainProfile } from "../chain-data/interface";
import { rankDestinies, type RankedDestiny } from "../destinies";
import { callLLM } from "../llm";

export interface DestinyAnalysis {
  primary: RankedDestiny;
  secondary: RankedDestiny[];
  narrative: string;       // LLM 生成的命境判词(2-3 句)
  metrics: {
    label: string;
    value: string;
    sub: string;
  }[];
}

export async function analyzeDestiny(profile: ChainProfile): Promise<DestinyAnalysis> {
  const ranked = rankDestinies(profile, 3);
  const primary = ranked[0];

  // 数据指标
  const metrics = [
    {
      label: "深夜交易占比",
      value: `${(profile.nightTxRatio * 100).toFixed(1)}%`,
      sub: profile.nightTxRatio > 0.5 ? `↑ 高于平均 ${(profile.nightTxRatio / 0.18).toFixed(1)}×` : "属于正常范围",
    },
    {
      label: "平均持仓",
      value: profile.avgHoldingDays < 1
        ? `${(profile.avgHoldingDays * 24).toFixed(1)} 小时`
        : `${profile.avgHoldingDays.toFixed(1)} 天`,
      sub: profile.avgHoldingDays < 7 ? "↓ 浮萍特征" : profile.avgHoldingDays > 100 ? "↑ 长线持有" : "中等持仓",
    },
    {
      label: "持有币种",
      value: `${profile.uniqueAssetCount} 种`,
      sub: profile.uniqueAssetCount > 30 ? "海王特征" : profile.uniqueAssetCount < 5 ? "专注信仰" : "适度分散",
    },
    {
      label: "最大单币占比",
      value: `${(profile.topConcentration * 100).toFixed(0)}%`,
      sub: profile.topConcentration > 0.7 ? "重仓信仰" : "分散持仓",
    },
  ];

  // 让 LLM 写一段判词
  const prompt = `用户钱包地址:${profile.address}
链上画像:
- 主命格:${primary.name}(${primary.englishName}),score=${primary.score}
- 次命格:${ranked[1]?.name}、${ranked[2]?.name}
- 深夜交易占比:${(profile.nightTxRatio * 100).toFixed(0)}%
- 平均持仓:${profile.avgHoldingDays.toFixed(0)} 天
- 持仓币种:${profile.uniqueAssetCount} 种
- 最大单币占比:${(profile.topConcentration * 100).toFixed(0)}%
- 已实现盈亏:$${profile.realizedPnLUSD}

请用 2-3 句话写一段「命境判词」。
要求:
1. 第一句直接给出命格的本质洞察(像盖棺定论)
2. 第二句揭示这个命格的"代价"或"代偿"
3. 文风:玄学 + 一点点辛辣,但不刻薄
4. 不要写"建议"、"试试"、"或许"这种软词
5. 不要换行,一段连写

只返回判词本身,不要任何前缀、不要引号、不要解释。`;

  const narrative = await callLLM(prompt);

  return {
    primary,
    secondary: ranked.slice(1),
    narrative,
    metrics,
  };
}
