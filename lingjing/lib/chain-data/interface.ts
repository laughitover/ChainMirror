/**
 * 链上数据接口 — Onchain OS 适配层
 *
 * 后续接入 Onchain OS 时,只需要新建一个实现这个接口的 class
 * 例如:lib/chain-data/onchainos.ts
 * 然后在 getChainDataProvider() 中切换即可。
 */

export interface Transaction {
  hash: string;
  timestamp: number;          // unix ms
  blockNumber: number;
  from: string;
  to: string;
  value: string;              // wei or smallest unit
  valueUSD: number;           // 美元等值(便于分析)
  asset: string;              // ETH / USDC / WBTC ...
  type: "send" | "receive" | "swap" | "approve" | "mint" | "stake" | "other";
  isLoss?: boolean;           // 是否亏损(基于成本)
  isPainful?: boolean;        // 是否年度最痛之一(后悔镜用)
}

export interface Holding {
  asset: string;
  symbol: string;
  amount: number;
  valueUSD: number;
  costBasisUSD?: number;      // 成本基础
  pnlUSD?: number;            // 浮盈亏
  firstAcquired: number;      // 首次获得时间
}

export interface ChainProfile {
  address: string;
  totalValueUSD: number;
  txCount: number;
  firstActiveDate: number;
  lastActiveDate: number;

  // 时段分布
  hourlyDistribution: number[];          // 24 个小时各时段交易占比
  nightTxRatio: number;                   // 深夜(0-6 点)交易占比

  // 持仓特征
  avgHoldingDays: number;
  uniqueAssetCount: number;               // 持有过的不同币种数
  topConcentration: number;                // 单币种最大占比

  // 行为特征
  lossNotStopRatio: number;                // 亏损不止损的比例
  fomoBuyCount: number;                    // 追高次数
  liquidationCount: number;                // 合约爆仓次数
  arbitrageCount: number;                  // 套利交易数
  airdropCount: number;                    // 空投交互数
  nftValueRatio: number;                   // NFT 占总资产比

  // 盈亏数据
  realizedPnLUSD: number;
  unrealizedPnLUSD: number;
  largestLossUSD: number;
  largestMissedGainUSD: number;            // 卖飞最痛(平行宇宙)

  // 原始数据(部分)
  recentTxs: Transaction[];
  topHoldings: Holding[];
  paintfulMoments: Transaction[];          // 最痛 5 笔
}

export interface ChainDataProvider {
  /** 检查地址有效性 */
  isValidAddress(address: string): boolean;

  /** 获取链上画像 */
  getProfile(address: string): Promise<ChainProfile>;
}
