import { NextRequest, NextResponse } from "next/server";
import { getChainDataProvider } from "@/lib/chain-data/mock";
import { analyzeDestiny } from "@/lib/analyzers/destiny";
import { analyzeAttachment } from "@/lib/analyzers/attachment";
import { analyzeParallel } from "@/lib/analyzers/parallel";
import { generateVerdict } from "@/lib/analyzers/verdict";
import { buildTokenMetadata } from "@/lib/nft-metadata";

export const maxDuration = 60;
export const dynamic = "force-dynamic";

export async function POST(req: NextRequest) {
  try {
    const { address } = await req.json();
    if (!address) {
      return NextResponse.json({ error: "Address is required" }, { status: 400 });
    }

    const provider = getChainDataProvider();
    if (!provider.isValidAddress(address)) {
      return NextResponse.json({ error: "Invalid Ethereum address format" }, { status: 400 });
    }

    // 1. 拉链上数据
    const profile = await provider.getProfile(address);

    // 2. 并行运行三面镜子(命境 / 心境 / 忆境)
    const [destiny, attachment, parallel] = await Promise.all([
      analyzeDestiny(profile),
      analyzeAttachment(profile),
      analyzeParallel(profile),
    ]);

    // 3. 命运总结(依赖前三个的输出)
    const verdict = await generateVerdict(destiny, attachment, parallel);

    // 4. 通证 metadata(预生成,等用户点 mint)
    const tokenMetadata = buildTokenMetadata({
      address,
      totalValueUSD: profile.totalValueUSD,
      destiny,
      attachment,
      parallel,
      verdict,
    });

    return NextResponse.json({
      address,
      profile: {
        totalValueUSD: profile.totalValueUSD,
        txCount: profile.txCount,
        firstActiveDate: profile.firstActiveDate,
        nightTxRatio: profile.nightTxRatio,
        avgHoldingDays: profile.avgHoldingDays,
        uniqueAssetCount: profile.uniqueAssetCount,
        topConcentration: profile.topConcentration,
        realizedPnLUSD: profile.realizedPnLUSD,
        topHoldings: profile.topHoldings.slice(0, 5),
        hourlyDistribution: profile.hourlyDistribution,
      },
      destiny,
      attachment,
      parallel,
      verdict,
      tokenMetadata,
    });
  } catch (error: any) {
    console.error("[analyze] error:", error);
    return NextResponse.json(
      { error: error?.message || "Analysis failed" },
      { status: 500 }
    );
  }
}
