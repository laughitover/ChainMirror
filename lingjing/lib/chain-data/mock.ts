import type { ChainDataProvider, ChainProfile, Transaction, Holding } from "./interface";

/**
 * Mock 链上数据 — 基于地址 hash 生成稳定的伪随机画像
 *
 * 5 个特殊地址有预设画像,其他地址按 hash 生成。
 * 接入 Onchain OS 后,把这个 class 整体替换即可。
 */

const PRESET_PROFILES: Record<string, Partial<ChainProfile>> = {
  // 「夜枭命 + 浮萍格」典型 — 深夜交易者
  "0x1111111111111111111111111111111111111111": {
    nightTxRatio: 0.73,
    avgHoldingDays: 2.1,
    uniqueAssetCount: 47,
    topConcentration: 0.18,
    lossNotStopRatio: 0.12,
    fomoBuyCount: 28,
    liquidationCount: 1,
    realizedPnLUSD: -23000,
    largestMissedGainUSD: 47000,
    largestLossUSD: 18500,
  },
  // 「定海格」典型 — 稳健派
  "0x2222222222222222222222222222222222222222": {
    nightTxRatio: 0.08,
    avgHoldingDays: 280,
    uniqueAssetCount: 6,
    topConcentration: 0.45,
    lossNotStopRatio: 0.08,
    fomoBuyCount: 2,
    liquidationCount: 0,
    realizedPnLUSD: 84000,
    largestMissedGainUSD: 12000,
    largestLossUSD: 3200,
  },
  // 「痴情劫」典型 — 不止损派
  "0x3333333333333333333333333333333333333333": {
    nightTxRatio: 0.31,
    avgHoldingDays: 95,
    uniqueAssetCount: 4,
    topConcentration: 0.78,
    lossNotStopRatio: 0.86,
    fomoBuyCount: 14,
    liquidationCount: 0,
    realizedPnLUSD: -67000,
    largestMissedGainUSD: 22000,
    largestLossUSD: 41000,
  },
  // 「鲸吞格」典型 — All in 信仰派
  "0x4444444444444444444444444444444444444444": {
    nightTxRatio: 0.45,
    avgHoldingDays: 380,
    uniqueAssetCount: 3,
    topConcentration: 0.92,
    lossNotStopRatio: 0.4,
    fomoBuyCount: 8,
    liquidationCount: 0,
    realizedPnLUSD: 215000,
    largestMissedGainUSD: 8000,
    largestLossUSD: 95000,
  },
  // 「杠杆魂」典型 — 合约成瘾
  "0x5555555555555555555555555555555555555555": {
    nightTxRatio: 0.55,
    avgHoldingDays: 0.8,
    uniqueAssetCount: 12,
    topConcentration: 0.35,
    lossNotStopRatio: 0.22,
    fomoBuyCount: 45,
    liquidationCount: 7,
    realizedPnLUSD: -125000,
    largestMissedGainUSD: 31000,
    largestLossUSD: 62000,
  },
};

/** 简单字符串 hash → 0..1 浮点数 */
function hashToUnit(s: string, salt: string = ""): number {
  let h = 5381;
  const full = s.toLowerCase() + salt;
  for (let i = 0; i < full.length; i++) {
    h = (h * 33) ^ full.charCodeAt(i);
  }
  return ((h >>> 0) % 10000) / 10000;
}

function clamp(v: number, lo: number, hi: number): number {
  return Math.max(lo, Math.min(hi, v));
}

function generateMockProfile(address: string): ChainProfile {
  const lower = address.toLowerCase();
  const preset = PRESET_PROFILES[lower] || {};

  // 用地址 hash 派生稳定的伪随机数
  const r = (salt: string) => hashToUnit(lower, salt);

  const nightTxRatio = preset.nightTxRatio ?? clamp(r("night") * 0.8 + 0.05, 0.05, 0.85);
  const avgHoldingDays = preset.avgHoldingDays ?? Math.round(Math.pow(r("hold"), 2) * 500 + 0.5);
  const uniqueAssetCount = preset.uniqueAssetCount ?? Math.round(r("uniq") * 60 + 2);
  const topConcentration = preset.topConcentration ?? clamp(r("conc") * 0.9 + 0.05, 0.05, 0.95);
  const lossNotStopRatio = preset.lossNotStopRatio ?? clamp(r("loss") * 0.9, 0.05, 0.9);
  const fomoBuyCount = preset.fomoBuyCount ?? Math.round(r("fomo") * 50);
  const liquidationCount = preset.liquidationCount ?? Math.round(Math.pow(r("liq"), 3) * 10);
  const realizedPnL = preset.realizedPnLUSD ?? Math.round((r("pnl") - 0.4) * 200000);
  const largestMissedGain = preset.largestMissedGainUSD ?? Math.round(r("miss") * 80000 + 5000);
  const largestLoss = preset.largestLossUSD ?? Math.round(r("ll") * 60000 + 1000);
  const totalValue = Math.round(r("total") * 500000 + 10000);

  // 24 小时分布:夜枭命的话 0-6 点高,白天低
  const hourlyDistribution = Array(24).fill(0).map((_, h) => {
    const isNight = h < 6;
    const baseWeight = isNight ? nightTxRatio / 6 : (1 - nightTxRatio) / 18;
    return baseWeight * (0.7 + r(`h${h}`) * 0.6);
  });
  const sum = hourlyDistribution.reduce((a, b) => a + b, 0);
  const normalized = hourlyDistribution.map(v => v / sum);

  // 生成最近交易
  const recentTxs: Transaction[] = Array(20).fill(null).map((_, i) => {
    const isNight = r(`tx-night-${i}`) < nightTxRatio;
    const hour = isNight ? Math.floor(r(`tx-h-${i}`) * 6) : Math.floor(r(`tx-h-${i}`) * 18 + 6);
    const daysAgo = Math.floor(r(`tx-d-${i}`) * 90);
    const ts = Date.now() - daysAgo * 86400000 - (24 - hour) * 3600000;
    const types: Transaction["type"][] = ["swap", "send", "receive", "swap", "swap", "approve"];
    const t = types[Math.floor(r(`tx-t-${i}`) * types.length)];
    const assets = ["ETH", "USDC", "WBTC", "PEPE", "SOL", "ARB"];
    const asset = assets[Math.floor(r(`tx-a-${i}`) * assets.length)];
    return {
      hash: `0x${i.toString(16).padStart(64, '0')}`,
      timestamp: ts,
      blockNumber: 19000000 - daysAgo * 7200,
      from: lower,
      to: `0x${"abc".repeat(13).slice(0, 40)}`,
      value: String(Math.floor(r(`tx-v-${i}`) * 1e18)),
      valueUSD: Math.round(r(`tx-vu-${i}`) * 5000 + 50),
      asset,
      type: t,
      isLoss: r(`tx-l-${i}`) < 0.3,
    };
  });

  // 持仓
  const holdingNames = ["ETH", "USDC", "WBTC", "PEPE", "SOL", "ARB", "OP", "MATIC"];
  const topHoldings: Holding[] = holdingNames.slice(0, Math.min(uniqueAssetCount, 6)).map((sym, i) => {
    const portion = i === 0 ? topConcentration : (1 - topConcentration) * Math.pow(0.5, i);
    const valueUSD = Math.round(totalValue * portion);
    return {
      asset: sym,
      symbol: sym,
      amount: valueUSD / (sym === "USDC" ? 1 : 2000 + r(`hp-${i}`) * 1000),
      valueUSD,
      costBasisUSD: Math.round(valueUSD * (0.7 + r(`cb-${i}`) * 0.6)),
      pnlUSD: 0,
      firstAcquired: Date.now() - Math.floor(r(`fa-${i}`) * 365 * 86400000 * 2),
    };
  }).map(h => ({ ...h, pnlUSD: h.valueUSD - (h.costBasisUSD || 0) }));

  // 最痛 5 笔
  const painful: Transaction[] = Array(5).fill(null).map((_, i) => {
    const daysAgo = Math.floor(r(`p-d-${i}`) * 365);
    return {
      hash: `0x${("p" + i).padStart(64, "0")}`,
      timestamp: Date.now() - daysAgo * 86400000,
      blockNumber: 19000000 - daysAgo * 7200,
      from: lower,
      to: `0x${"def".repeat(13).slice(0, 40)}`,
      value: "0",
      valueUSD: Math.round(r(`p-v-${i}`) * largestMissedGain * 0.6 + 1000),
      asset: ["ETH", "WBTC", "SOL", "PEPE", "ARB"][i],
      type: "swap",
      isLoss: true,
      isPainful: true,
    };
  });

  return {
    address,
    totalValueUSD: totalValue,
    txCount: Math.round(r("txc") * 800 + 50),
    firstActiveDate: Date.now() - Math.floor(r("first") * 365 * 86400000 * 4),
    lastActiveDate: Date.now() - Math.floor(r("last") * 7 * 86400000),
    hourlyDistribution: normalized,
    nightTxRatio,
    avgHoldingDays,
    uniqueAssetCount,
    topConcentration,
    lossNotStopRatio,
    fomoBuyCount,
    liquidationCount,
    arbitrageCount: Math.round(r("arb") * 30),
    airdropCount: Math.round(r("air") * 100),
    nftValueRatio: clamp(r("nft") * 0.6, 0, 0.6),
    realizedPnLUSD: realizedPnL,
    unrealizedPnLUSD: Math.round((r("unre") - 0.5) * 50000),
    largestLossUSD: largestLoss,
    largestMissedGainUSD: largestMissedGain,
    recentTxs,
    topHoldings,
    paintfulMoments: painful,
  };
}

export class MockChainDataProvider implements ChainDataProvider {
  isValidAddress(address: string): boolean {
    return /^0x[a-fA-F0-9]{40}$/.test(address);
  }

  async getProfile(address: string): Promise<ChainProfile> {
    if (!this.isValidAddress(address)) {
      throw new Error("Invalid Ethereum address");
    }
    // 模拟 600ms 链上查询延迟
    await new Promise(res => setTimeout(res, 600));
    return generateMockProfile(address);
  }
}

/**
 * 单例入口 · 自动选择 Provider
 *
 * 切换逻辑:
 *   - 配置了 ONCHAIN_OS_API_KEY → 使用 OnchainOSProvider(真实链上数据)
 *   - 否则 → 使用 MockChainDataProvider(开发 / 演示模式)
 *
 * 这是接入 Onchain OS 的唯一切换点,业务代码无需修改。
 */
let provider: ChainDataProvider | null = null;
export function getChainDataProvider(): ChainDataProvider {
  if (provider) return provider;

  if (process.env.ONCHAIN_OS_API_KEY) {
    // 动态加载,避免 crypto 模块影响客户端打包
    // eslint-disable-next-line @typescript-eslint/no-require-imports, @typescript-eslint/no-var-requires
    const { OnchainOSProvider } = require("./onchainos");
    provider = new OnchainOSProvider();
    console.log("[chain-data] OnchainOSProvider · 真实链上数据");
  } else {
    provider = new MockChainDataProvider();
    console.log("[chain-data] MockChainDataProvider · 模拟数据(配置 ONCHAIN_OS_API_KEY 切换)");
  }
  return provider!;
}
