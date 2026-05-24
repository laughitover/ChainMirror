export interface RelationshipType {
  id: string;
  name: string;
  english: string;
  scoreRange: [number, number];
  verdict: string;
  matchKey: (a: string, b: string) => number;  // 返回 0-100 的契合度
}

/** 16 关系类型 */
export const RELATIONSHIPS: RelationshipType[] = [
  {
    id: "btc-eth",
    name: "BTC × ETH 型",
    english: "Symbiotic",
    scoreRange: [85, 95],
    verdict: "你稳他烈,长期看好",
    matchKey: (a, b) => {
      const pair = new Set([a, b]);
      if (pair.has("dinghai") && pair.has("jingtun")) return 90;
      return 0;
    },
  },
  {
    id: "luna-ust",
    name: "LUNA × UST 型",
    english: "Bonded to Death",
    scoreRange: [90, 99],
    verdict: "绑死了,一起涨,一起死",
    matchKey: (a, b) => {
      if (a === "jingtun" && b === "jingtun") return 95;
      return 0;
    },
  },
  {
    id: "maxi-degen",
    name: "Maxi × Degen 型",
    english: "Love-Hate",
    scoreRange: [60, 75],
    verdict: "三观不合,但欲罢不能",
    matchKey: (a, b) => {
      const pair = new Set([a, b]);
      if (pair.has("dinghai") && pair.has("ganggan")) return 68;
      return 0;
    },
  },
  {
    id: "vitalik-cz",
    name: "Vitalik × CZ 型",
    english: "Parallel Universes",
    scoreRange: [40, 55],
    verdict: "都很厉害,但永远不会在一起",
    matchKey: (a, b) => {
      const pair = new Set([a, b]);
      if (pair.has("tao") && pair.has("haiwang")) return 47;
      return 0;
    },
  },
  {
    id: "rug-jiucai",
    name: "Rug × 韭菜型",
    english: "Disaster",
    scoreRange: [10, 30],
    verdict: "建议止损,赶紧逃",
    matchKey: (a, b) => {
      const pair = new Set([a, b]);
      if (pair.has("ganggan") && pair.has("fomo")) return 20;
      return 0;
    },
  },
  {
    id: "doge-shiba",
    name: "Doge × Shiba 型",
    english: "Happy Fools",
    scoreRange: [70, 85],
    verdict: "你们快乐就好",
    matchKey: (a, b) => {
      if (a === "fomo" && b === "fomo") return 78;
      return 0;
    },
  },
  {
    id: "diamond-hands",
    name: "Diamond Hands 型",
    english: "Soul Mates",
    scoreRange: [88, 96],
    verdict: "一起死扛,一起涅槃",
    matchKey: (a, b) => {
      if (a === "chiqing" && b === "chiqing") return 92;
      return 0;
    },
  },
  {
    id: "mirror",
    name: "Mirror 型",
    english: "Mirrored Souls",
    scoreRange: [75, 90],
    verdict: "深夜里有彼此就够了",
    matchKey: (a, b) => {
      if (a === "yexiao" && b === "yexiao") return 82;
      return 0;
    },
  },
  {
    id: "yin-yang",
    name: "Yin-Yang 型",
    english: "Perfect Complement",
    scoreRange: [92, 99],
    verdict: "他压住你的冲动,你给他温度",
    matchKey: (a, b) => {
      const pair = new Set([a, b]);
      if (pair.has("chiqing") && pair.has("dinghai")) return 96;
      if (pair.has("yexiao") && pair.has("dinghai")) return 88;
      return 0;
    },
  },
  {
    id: "ghost",
    name: "Ghost Trader 型",
    english: "Lost in Translation",
    scoreRange: [20, 40],
    verdict: "一个不动一个跑得飞,聊不到一起",
    matchKey: (a, b) => {
      const pair = new Set([a, b]);
      if (pair.has("shoucai") && pair.has("fuping")) return 28;
      return 0;
    },
  },
];

/** 通用 fallback:基于命格距离生成相对契合度 */
function genericMatch(destinyA: string, destinyB: string): { score: number; verdict: string } {
  if (destinyA === destinyB) {
    return { score: 75, verdict: "同道中人,惺惺相惜" };
  }
  // 简化:用字符串 hash 派生稳定的伪相容度
  const combo = [destinyA, destinyB].sort().join("-");
  let h = 5381;
  for (let i = 0; i < combo.length; i++) h = (h * 33) ^ combo.charCodeAt(i);
  const score = Math.abs(h) % 60 + 30;  // 30-90
  const verdicts = [
    "缘分浅,但谁知道呢",
    "互补型搭档",
    "性格不同,但有火花",
    "稳定可靠的组合",
    "命运给了你们一个题目",
  ];
  return {
    score,
    verdict: verdicts[Math.abs(h) % verdicts.length],
  };
}

/** 主匹配入口 */
export function matchRelationship(destinyA: string, destinyB: string): {
  type: RelationshipType | null;
  score: number;
  verdict: string;
} {
  for (const rel of RELATIONSHIPS) {
    const score = rel.matchKey(destinyA, destinyB);
    if (score > 0) {
      return { type: rel, score, verdict: rel.verdict };
    }
  }
  const fallback = genericMatch(destinyA, destinyB);
  return { type: null, score: fallback.score, verdict: fallback.verdict };
}
