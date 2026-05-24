import type { ChainProfile } from "./chain-data/interface";

export interface Destiny {
  id: string;
  name: string;
  englishName: string;
  attachmentType: string;
  symbol: string;          // 单字符号
  verdict: string;
  description: string;
  /** 评分函数:返回 0-100,越高越匹配 */
  score: (p: ChainProfile) => number;
}

/** 计算后的命格(score 已是数字) */
export interface RankedDestiny {
  id: string;
  name: string;
  englishName: string;
  attachmentType: string;
  symbol: string;
  verdict: string;
  description: string;
  score: number;
}

export const DESTINIES: Destiny[] = [
  {
    id: "yexiao",
    name: "夜枭命",
    englishName: "Night Owl",
    attachmentType: "焦虑型",
    symbol: "枭",
    verdict: "黑夜给你机会,也给你后悔",
    description: "深夜交易占比超过 60%,作息颠倒。链上的你最活跃在凌晨 0-6 点,白天反而平静。",
    score: (p) => {
      if (p.nightTxRatio > 0.6) return 90 + (p.nightTxRatio - 0.6) * 25;
      if (p.nightTxRatio > 0.4) return 60 + (p.nightTxRatio - 0.4) * 150;
      return p.nightTxRatio * 150;
    },
  },
  {
    id: "fuping",
    name: "浮萍格",
    englishName: "Drifter",
    attachmentType: "回避型",
    symbol: "萍",
    verdict: "你不是在投资,你在逃跑",
    description: "平均持仓不到 3 天,频繁切换。永远在追下一个,永远握不住手里的。",
    score: (p) => {
      if (p.avgHoldingDays < 3) return 85 + (3 - p.avgHoldingDays) * 5;
      if (p.avgHoldingDays < 14) return 60 - p.avgHoldingDays * 2;
      return Math.max(0, 30 - p.avgHoldingDays);
    },
  },
  {
    id: "chiqing",
    name: "痴情劫",
    englishName: "Diamond Hands of Pain",
    attachmentType: "焦虑依恋",
    symbol: "痴",
    verdict: "你爱的不是币,是不愿承认错",
    description: "亏损单不止损,长期死扛。明明早就该走,可你就是不舍。",
    score: (p) => p.lossNotStopRatio * 95,
  },
  {
    id: "dinghai",
    name: "定海格",
    englishName: "The Anchored",
    attachmentType: "安全型",
    symbol: "定",
    verdict: "你赚的不多,但你睡得香",
    description: "止损纪律严格,情绪稳定。链上的你不慌不忙,大多数人羡慕的样子。",
    score: (p) => {
      const stopLossDiscipline = (1 - p.lossNotStopRatio) * 40;
      const stableHolding = Math.min(p.avgHoldingDays / 5, 30);
      const lowFomo = Math.max(0, 20 - p.fomoBuyCount * 2);
      const lowLiq = Math.max(0, 10 - p.liquidationCount * 5);
      return stopLossDiscipline + stableHolding + lowFomo + lowLiq;
    },
  },
  {
    id: "haiwang",
    name: "海王格",
    englishName: "The Polyamorous",
    attachmentType: "回避型",
    symbol: "海",
    verdict: "都喜欢一点,等于都不爱",
    description: "持仓 50+ 币种,雨露均沾。你以为是分散风险,其实是不想认真。",
    score: (p) => {
      if (p.uniqueAssetCount > 50) return 90;
      if (p.uniqueAssetCount > 30) return 60 + (p.uniqueAssetCount - 30);
      return p.uniqueAssetCount;
    },
  },
  {
    id: "jingtun",
    name: "鲸吞格",
    englishName: "The All-In Believer",
    attachmentType: "痴迷型",
    symbol: "鲸",
    verdict: "All in 不是策略,是宗教",
    description: "单币种重仓超过 80%,信仰深厚。要么封神,要么归零。",
    score: (p) => {
      if (p.topConcentration > 0.8) return 85 + p.topConcentration * 15;
      return p.topConcentration * 80;
    },
  },
  {
    id: "fomo",
    name: "FOMO 命",
    englishName: "The Chaser",
    attachmentType: "焦虑型",
    symbol: "焦",
    verdict: "看到别人赚钱比自己亏钱还痛",
    description: "追高频次远超平均,每次顶部都在你身上。错过比亏损更让你难受。",
    score: (p) => Math.min(95, p.fomoBuyCount * 3),
  },
  {
    id: "shoucai",
    name: "守财奴",
    englishName: "The Hodler",
    attachmentType: "安全 / 回避型",
    symbol: "守",
    verdict: "不动是最好的策略,也是最无聊的人生",
    description: "极少交易,长期 hold。链上的你像一座沉默的山,既不闪光,也不会塌方。",
    score: (p) => {
      if (p.txCount < 50 && p.avgHoldingDays > 200) return 88;
      if (p.txCount < 100) return 60;
      return Math.max(0, 50 - p.txCount / 10);
    },
  },
  {
    id: "ganggan",
    name: "杠杆魂",
    englishName: "The Leveraged Soul",
    attachmentType: "冒险型",
    symbol: "杠",
    verdict: "你爱的不是币,是肾上腺素",
    description: "合约爆仓 ≥ 3 次。亏的不是钱,是肾上腺素的代价。",
    score: (p) => {
      if (p.liquidationCount >= 3) return 85 + p.liquidationCount * 3;
      return p.liquidationCount * 25;
    },
  },
  {
    id: "tao",
    name: "套利师",
    englishName: "The Arbitrageur",
    attachmentType: "理性型",
    symbol: "套",
    verdict: "你不在交易,你在做工",
    description: "DEX 套利 / MEV 行为多。你把交易做成了打工,稳赚不赔但也无趣。",
    score: (p) => Math.min(90, p.arbitrageCount * 4),
  },
  {
    id: "kongtou",
    name: "空投猎人",
    englishName: "The Airdrop Hunter",
    attachmentType: "投机型",
    symbol: "猎",
    verdict: "你不是用户,你是劳动力",
    description: "多链小额交互,女巫嫌疑明显。你在为协议打工,换一份不确定的回报。",
    score: (p) => Math.min(88, p.airdropCount * 1.2),
  },
  {
    id: "nft",
    name: "NFT 痴",
    englishName: "The Collector",
    attachmentType: "情感型",
    symbol: "藏",
    verdict: "你买的不是图,是身份",
    description: "NFT 资产超过总资产 50%。你买的是人格归属,不是 JPEG。",
    score: (p) => p.nftValueRatio > 0.5 ? 85 + p.nftValueRatio * 15 : p.nftValueRatio * 100,
  },
];

/** 计算用户最匹配的命格(返回 top N) */
export function rankDestinies(profile: ChainProfile, top: number = 3): RankedDestiny[] {
  const scored: RankedDestiny[] = DESTINIES.map(d => ({
    id: d.id,
    name: d.name,
    englishName: d.englishName,
    attachmentType: d.attachmentType,
    symbol: d.symbol,
    verdict: d.verdict,
    description: d.description,
    score: Math.round(d.score(profile)),
  }));
  return scored.sort((a, b) => b.score - a.score).slice(0, top);
}
