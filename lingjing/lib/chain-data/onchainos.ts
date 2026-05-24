/**
 * Onchain OS Provider — 接入 OKX Onchain OS 真实链上数据
 *
 * 文档:https://web3.okx.com/zh-hans/onchainos/dev-docs
 * 主要使用 API:
 *   - GET  /api/v5/wallet/post-transaction/transactions-by-address  (交易历史)
 *   - POST /api/v5/wallet/asset/token-balances                       (代币余额)
 *
 * 使用方法:
 *   1. 在 .env.local 中配置 ONCHAIN_OS_API_KEY、ONCHAIN_OS_SECRET、ONCHAIN_OS_PASSPHRASE
 *   2. 在调用处切换 provider:
 *      import { OnchainOSProvider } from "./onchainos";
 *      import { MockChainDataProvider } from "./mock";
 *      export const provider = process.env.ONCHAIN_OS_API_KEY
 *        ? new OnchainOSProvider()
 *        : new MockChainDataProvider();
 */

import crypto from "crypto";
import type {
  ChainDataProvider,
  ChainProfile,
  Transaction,
  Holding,
} from "./interface";

const BASE_URL = "https://web3.okx.com";

interface OnchainOSConfig {
  apiKey: string;
  secret: string;
  passphrase: string;
  /** chainIndex: 1=ETH, 56=BSC, 137=Polygon, 501=Solana ... */
  defaultChainIndex?: string;
}

interface RawTransaction {
  chainIndex: string;
  txHash: string;
  txTime: string;
  from: { address: string; amount: string }[];
  to: { address: string; amount: string }[];
  tokenAddress: string;
  amount: string;
  symbol: string;
  txFee: string;
  txStatus: "success" | "fail" | "pending";
  itype: string;
  hitBlacklist?: boolean;
  tag?: string;
  blockNumber?: string;
}

interface RawTokenBalance {
  chainIndex: string;
  tokenContractAddress: string;
  symbol: string;
  balance: string;
  tokenPrice: string;
  isRiskToken?: boolean;
}

export class OnchainOSProvider implements ChainDataProvider {
  private config: OnchainOSConfig;

  constructor(config?: Partial<OnchainOSConfig>) {
    this.config = {
      apiKey: config?.apiKey || process.env.ONCHAIN_OS_API_KEY || "",
      secret: config?.secret || process.env.ONCHAIN_OS_SECRET || "",
      passphrase: config?.passphrase || process.env.ONCHAIN_OS_PASSPHRASE || "",
      defaultChainIndex: config?.defaultChainIndex || "1",
    };
    if (!this.config.apiKey) {
      throw new Error(
        "OnchainOSProvider: 缺少 ONCHAIN_OS_API_KEY。申请凭证:https://web3.okx.com/onchainos/dev-docs/home/api-access-and-usage"
      );
    }
  }

  isValidAddress(address: string): boolean {
    return /^0x[a-fA-F0-9]{40}$/.test(address);
  }

  private async request<T>(
    method: "GET" | "POST",
    path: string,
    body?: unknown,
    retryCount: number = 0
  ): Promise<T> {
    const timestamp = new Date().toISOString();
    const bodyStr = body ? JSON.stringify(body) : "";
    const prehash = timestamp + method + path + bodyStr;
    const signature = crypto
      .createHmac("sha256", this.config.secret)
      .update(prehash)
      .digest("base64");

    const url = `${BASE_URL}${path}`;

    if (process.env.ONCHAIN_OS_DEBUG === "1") {
      console.log(`[onchainos] ${method} ${path}`);
      console.log(`[onchainos] timestamp=${timestamp}`);
    }

    const res = await fetch(url, {
      method,
      headers: {
        "Content-Type": "application/json",
        "OK-ACCESS-KEY": this.config.apiKey,
        "OK-ACCESS-SIGN": signature,
        "OK-ACCESS-TIMESTAMP": timestamp,
        "OK-ACCESS-PASSPHRASE": this.config.passphrase,
      },
      body: bodyStr || undefined,
    });

    const responseText = await res.text();

    // 429 限流自动重试
    if (res.status === 429 && retryCount < 3) {
      const waitMs = 1000 * Math.pow(2, retryCount); // 1s, 2s, 4s
      if (process.env.ONCHAIN_OS_DEBUG === "1") {
        console.log(`[onchainos] 429 限流,等待 ${waitMs}ms 后重试 (${retryCount + 1}/3)`);
      }
      await new Promise((r) => setTimeout(r, waitMs));
      return this.request<T>(method, path, body, retryCount + 1);
    }

    if (!res.ok) {
      throw new Error(
        `Onchain OS API HTTP ${res.status} ${res.statusText} on ${method} ${path}\n` +
        `Response body: ${responseText.slice(0, 500)}`
      );
    }

    let data: any;
    try {
      data = JSON.parse(responseText);
    } catch {
      throw new Error(`Onchain OS: 非 JSON 响应: ${responseText.slice(0, 200)}`);
    }

    if (data.code && data.code !== "0") {
      throw new Error(`Onchain OS API: code=${data.code} msg=${data.msg || "(无)"}`);
    }
    return data as T;
  }

  /** 简单的请求间隔,避免触发 OKX 限流 */
  private async sleep(ms: number): Promise<void> {
    return new Promise((resolve) => setTimeout(resolve, ms));
  }

  private async fetchTransactions(
    address: string,
    limit: number = 20
  ): Promise<RawTransaction[]> {
    const all: RawTransaction[] = [];
    let cursor = "";
    let pageNum = 0;
    while (all.length < limit) {
      const path =
        `/api/v5/wallet/post-transaction/transactions-by-address` +
        `?address=${address}` +
        `&chains=${this.config.defaultChainIndex}` +
        (cursor ? `&cursor=${cursor}` : "");

      // 翻页之间隔 1.2s,避免 429(试用级限流严)
      if (pageNum > 0) await this.sleep(1200);
      pageNum++;

      const resp = await this.request<{
        data: { cursor: string; transactionList: RawTransaction[] }[];
      }>("GET", path);

      const page = resp.data?.[0];
      if (!page?.transactionList?.length) break;
      all.push(...page.transactionList);
      cursor = page.cursor;
      if (!cursor) break;
    }
    return all.slice(0, limit);
  }

  private async fetchHoldings(
    address: string
  ): Promise<{ symbol: string; balanceUSD: number; amount: number; contractAddress: string }[]> {
    // 用 by-address 接口(GET),不需要 accountId
    const path = `/api/v5/wallet/asset/all-token-balances-by-address` +
      `?address=${address}` +
      `&chains=${this.config.defaultChainIndex}` +
      `&excludeRiskToken=1`;
    const resp = await this.request<{
      data: { tokenAssets: RawTokenBalance[] }[];
    }>("GET", path);

    const assets = resp.data?.[0]?.tokenAssets || [];
    return assets
      .filter((a) => !a.isRiskToken && parseFloat(a.balance) > 0)
      .map((a) => ({
        symbol: a.symbol,
        contractAddress: a.tokenContractAddress,
        amount: parseFloat(a.balance),
        balanceUSD: parseFloat(a.balance) * parseFloat(a.tokenPrice || "0"),
      }));
  }

  async getProfile(address: string): Promise<ChainProfile> {
    // 串行执行,避免触发 OKX 限流(试用级 quota 严)
    const rawTxs = await this.fetchTransactions(address, 20);
    await this.sleep(1200);
    const rawHoldings = await this.fetchHoldings(address);

    return computeChainProfile(address, rawTxs, rawHoldings);
  }
}

// ============================================================================
// 数据加工:从原始 tx + holding 数据,计算 ChainProfile
// ============================================================================

function computeChainProfile(
  address: string,
  rawTxs: RawTransaction[],
  rawHoldings: { symbol: string; balanceUSD: number; amount: number; contractAddress: string }[]
): ChainProfile {
  const lowerAddr = address.toLowerCase();

  // ---- 转换 tx 类型 ----
  const txs: Transaction[] = rawTxs.map((tx) => {
    const isSelfFrom = tx.from?.[0]?.address?.toLowerCase() === lowerAddr;
    const isSelfTo = tx.to?.[0]?.address?.toLowerCase() === lowerAddr;
    let type: Transaction["type"] = "other";
    if (isSelfFrom && !isSelfTo) type = "send";
    else if (!isSelfFrom && isSelfTo) type = "receive";
    if (tx.itype === "2") type = "swap";

    return {
      hash: tx.txHash,
      timestamp: parseInt(tx.txTime),
      blockNumber: parseInt(tx.blockNumber || "0"),
      from: tx.from?.[0]?.address || "",
      to: tx.to?.[0]?.address || "",
      value: tx.amount,
      valueUSD: 0, // 需要价格 API,后续接入补充
      asset: tx.symbol || "UNKNOWN",
      type,
    };
  });

  // ---- 时段分布(0-23 占比,UTC+8) ----
  const hourlyDistribution = new Array(24).fill(0);
  txs.forEach((tx) => {
    if (!tx.timestamp) return;
    const d = new Date(tx.timestamp);
    const hour = (d.getUTCHours() + 8) % 24;
    hourlyDistribution[hour]++;
  });
  const totalTx = txs.length;
  if (totalTx > 0) {
    for (let i = 0; i < 24; i++) hourlyDistribution[i] /= totalTx;
  }
  const nightTxRatio = hourlyDistribution.slice(0, 6).reduce((a, b) => a + b, 0);

  // ---- 持仓周期 ----
  const tokenFirstSeen: Record<string, number> = {};
  const tokenLastSeen: Record<string, number> = {};
  txs.forEach((tx) => {
    const sym = tx.asset;
    if (!sym || sym === "UNKNOWN" || !tx.timestamp) return;
    if (!tokenFirstSeen[sym] || tx.timestamp < tokenFirstSeen[sym]) tokenFirstSeen[sym] = tx.timestamp;
    if (!tokenLastSeen[sym] || tx.timestamp > tokenLastSeen[sym]) tokenLastSeen[sym] = tx.timestamp;
  });
  const holdingDaysList = Object.keys(tokenFirstSeen).map(
    (sym) => (tokenLastSeen[sym] - tokenFirstSeen[sym]) / 86_400_000
  );
  const avgHoldingDays = holdingDaysList.length
    ? holdingDaysList.reduce((a, b) => a + b, 0) / holdingDaysList.length
    : 0;

  // ---- 资产多样性 ----
  const uniqueAssets = new Set(txs.map((t) => t.asset).filter((a) => a && a !== "UNKNOWN"));
  const uniqueAssetCount = uniqueAssets.size;

  // ---- 集中度 ----
  const totalUSD = rawHoldings.reduce((s, h) => s + h.balanceUSD, 0);
  const maxHolding = rawHoldings.reduce(
    (m, h) => (h.balanceUSD > m ? h.balanceUSD : m),
    0
  );
  const topConcentration = totalUSD > 0 ? maxHolding / totalUSD : 0;

  // ---- FOMO 追买(启发式) ----
  const buyTimestamps: Record<string, number[]> = {};
  txs.forEach((tx) => {
    if ((tx.type === "receive" || tx.type === "swap") && tx.timestamp) {
      buyTimestamps[tx.asset] = buyTimestamps[tx.asset] || [];
      buyTimestamps[tx.asset].push(tx.timestamp);
    }
  });
  let fomoBuyCount = 0;
  Object.values(buyTimestamps).forEach((times) => {
    times.sort((a, b) => a - b);
    for (let i = 1; i < times.length; i++) {
      if (times[i] - times[i - 1] < 3600_000) fomoBuyCount++;
    }
  });

  // ---- 爆仓 / 空投扫描 ----
  const liquidationCount = rawTxs.filter(
    (tx) => tx.tag?.toLowerCase().includes("liquid")
  ).length;
  const airdropCount = rawTxs.filter(
    (tx) => tx.tag?.toLowerCase().includes("airdrop")
  ).length;
  const arbitrageCount = Math.floor(txs.filter((t) => t.type === "swap").length / 5);

  const timestamps = txs.map((t) => t.timestamp).filter((t) => t > 0);
  const firstActiveDate = timestamps.length ? Math.min(...timestamps) : Date.now();
  const lastActiveDate = timestamps.length ? Math.max(...timestamps) : Date.now();

  const topHoldings: Holding[] = rawHoldings
    .sort((a, b) => b.balanceUSD - a.balanceUSD)
    .slice(0, 10)
    .map((h) => ({
      asset: h.symbol,
      symbol: h.symbol,
      amount: h.amount,
      valueUSD: h.balanceUSD,
      firstAcquired: tokenFirstSeen[h.symbol] || Date.now(),
    }));

  return {
    address,
    totalValueUSD: totalUSD,
    txCount: txs.length,
    firstActiveDate,
    lastActiveDate,
    hourlyDistribution,
    nightTxRatio,
    avgHoldingDays,
    uniqueAssetCount,
    topConcentration,
    // 以下需要价格 API + 历史 PnL 推算,V1 留 0,接入价格后逐步补
    lossNotStopRatio: 0,
    fomoBuyCount,
    liquidationCount,
    arbitrageCount,
    airdropCount,
    nftValueRatio: 0,
    realizedPnLUSD: 0,
    unrealizedPnLUSD: 0,
    largestLossUSD: 0,
    largestMissedGainUSD: 0,
    recentTxs: txs.slice(0, 50),
    topHoldings,
    paintfulMoments: txs.slice(0, 5),
  };
}
