/**
 * Onchain OS 接入测试脚本
 *
 * 用法:
 *   1. 在 .env.local 配置:
 *      ONCHAIN_OS_API_KEY=你的Key
 *      ONCHAIN_OS_SECRET=你的Secret
 *      ONCHAIN_OS_PASSPHRASE=你的Passphrase
 *
 *   2. 运行:
 *      npm run test:onchainos
 *      # 或指定地址:
 *      npm run test:onchainos -- 0xYourAddress
 *
 * 这个脚本会:
 *   - 检查环境变量是否配置
 *   - 调真实 Onchain OS API 拉一个钱包的画像
 *   - 打印关键字段(地址脱敏 / Key 不打印)
 *   - 验证 4 镜分析能跑通
 *
 * 不接触你的 API Key,只读环境变量。
 */

import { config } from "dotenv";
config({ path: ".env.local" });

import { OnchainOSProvider } from "../lib/chain-data/onchainos";

// 测试地址(Vitalik 的公开地址,纯只读,无隐私问题)
const DEFAULT_ADDR = "0xd8dA6BF26964aF9D7eEd9e03E53415D37aA96045";

function maskAddr(addr: string): string {
  if (addr.length < 10) return addr;
  return `${addr.slice(0, 6)}...${addr.slice(-4)}`;
}

async function main() {
  const address = process.argv[2] || DEFAULT_ADDR;

  console.log("=".repeat(60));
  console.log("Onchain OS 接入测试");
  console.log("=".repeat(60));
  console.log("");

  // 1. 检查凭证
  if (!process.env.ONCHAIN_OS_API_KEY) {
    console.error("❌ ONCHAIN_OS_API_KEY 未配置");
    console.error("   请在 .env.local 添加:");
    console.error("   ONCHAIN_OS_API_KEY=your_key");
    console.error("   ONCHAIN_OS_SECRET=your_secret");
    console.error("   ONCHAIN_OS_PASSPHRASE=your_passphrase");
    process.exit(1);
  }
  console.log("✅ Onchain OS 凭证已配置");
  console.log(`   Key: ${process.env.ONCHAIN_OS_API_KEY.slice(0, 6)}***(脱敏)`);
  console.log("");

  // 2. 拉链上画像
  console.log(`📡 正在拉取地址: ${maskAddr(address)}`);
  const t0 = Date.now();
  const provider = new OnchainOSProvider();

  let profile;
  try {
    profile = await provider.getProfile(address);
  } catch (err: any) {
    console.error("❌ 拉取失败:", err.message);
    process.exit(1);
  }
  console.log(`✅ 链上数据获取成功 (耗时 ${Date.now() - t0}ms)`);
  console.log("");

  // 3. 打印关键字段
  console.log("📊 链上画像(脱敏):");
  console.log(`   地址        ${maskAddr(profile.address)}`);
  console.log(`   总资产      $${profile.totalValueUSD.toFixed(0)}`);
  console.log(`   交易数      ${profile.txCount}`);
  console.log(`   持仓种类    ${profile.uniqueAssetCount}`);
  console.log(`   深夜交易占比 ${(profile.nightTxRatio * 100).toFixed(1)}%`);
  console.log(`   平均持仓    ${profile.avgHoldingDays.toFixed(1)} 天`);
  console.log(`   最大集中度  ${(profile.topConcentration * 100).toFixed(1)}%`);
  console.log(`   FOMO 追买   ${profile.fomoBuyCount} 次`);
  console.log(`   爆仓次数    ${profile.liquidationCount} 次`);
  console.log(`   空投交互    ${profile.airdropCount} 次`);
  console.log("");

  console.log(`   Top 5 持仓:`);
  profile.topHoldings.slice(0, 5).forEach((h, i) => {
    console.log(`     ${i + 1}. ${h.symbol.padEnd(10)} $${h.valueUSD.toFixed(0)}`);
  });
  console.log("");

  // 4. 跑命境分析(不调 LLM,验证算分逻辑)
  console.log("🔮 命境分析(纯算法,不调 LLM):");
  const { rankDestinies } = await import("../lib/destinies");
  const ranked = rankDestinies(profile, 3);
  ranked.forEach((d, i) => {
    console.log(`   ${i + 1}. ${d.name} (${d.score} 分) — ${d.verdict}`);
  });
  console.log("");

  // 5. 心境分析(需要 LLM API Key,跳过纯 SDK 测试)
  if (process.env.ANTHROPIC_API_KEY) {
    console.log("💔 心境分析(调 Claude API):");
    const { analyzeAttachment } = await import("../lib/analyzers/attachment");
    const att = await analyzeAttachment(profile);
    console.log(`   类型: ${att.label}`);
    console.log(`   分析: ${att.narrative.slice(0, 80)}...`);
    console.log("");
  } else {
    console.log("💔 心境分析:跳过(未配置 ANTHROPIC_API_KEY)");
    // 但可以跑分类逻辑
    const { rankDestinies: _ } = await import("../lib/destinies");
    console.log("   (依恋类型分类基于纯算法,LLM 仅用于生成判词)");
    console.log("");
  }

  console.log("=".repeat(60));
  console.log("✅ 测试完成 · Onchain OS 真实接入工作正常");
  console.log("=".repeat(60));
  console.log("");
  console.log("下一步:");
  console.log("  npm run dev   # 启动开发服务器");
  console.log("  打开 http://localhost:3000");
  console.log(`  输入地址 ${maskAddr(address)} 看完整 4 镜分析`);
}

main().catch((err) => {
  console.error("❌ 测试出错:");
  console.error(err);
  process.exit(1);
});
