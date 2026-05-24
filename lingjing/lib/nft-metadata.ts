import type { DestinyAnalysis } from "./analyzers/destiny";
import type { AttachmentAnalysis } from "./analyzers/attachment";
import type { ParallelAnalysis } from "./analyzers/parallel";
import type { VerdictResult } from "./analyzers/verdict";

/**
 * 灵镜通证 NFT Metadata
 * 遵循 ERC-721 metadata 标准 + 灵镜自定义字段
 */
export interface LingjingTokenMetadata {
  name: string;
  description: string;
  image: string;                  // 通证视觉图片 URL
  external_url: string;           // 详情页
  attributes: Array<{
    trait_type: string;
    value: string | number;
    display_type?: "number" | "boost_number" | "boost_percentage" | "date";
  }>;
  // 灵镜扩展字段
  lingjing: {
    address: string;
    destinyId: string;
    destinyName: string;
    attachmentType: string;
    evolutionStage: number;        // 1-5
    largestMissedUSD: number;
    mintedAt: number;              // unix ms
    proofOfBehavior: string;       // 行为证明 hash
  };
}

/**
 * 计算进化阶段(1-5)
 * 基于行为成熟度
 */
function calcEvolutionStage(destiny: DestinyAnalysis, attachment: AttachmentAnalysis): number {
  // 安全型 = 高级,矛盾型 = 初级
  let base = 1;
  if (attachment.type === "secure") base = 4;
  else if (attachment.type === "anxious" || attachment.type === "avoidant") base = 2;
  else base = 1;

  // 主命格是定海/守财 → +1
  if (["dinghai", "shoucai", "tao"].includes(destiny.primary.id)) base += 1;
  // 痴情劫 / FOMO 命 → -0(已经是低)
  return Math.max(1, Math.min(5, base));
}

/** 生成行为证明 hash(简化:用画像数据 hash) */
function generateProofOfBehavior(address: string, destinyId: string, totalValueUSD: number): string {
  let h = 5381;
  const s = `${address}:${destinyId}:${totalValueUSD}:lingjing`;
  for (let i = 0; i < s.length; i++) h = (h * 33) ^ s.charCodeAt(i);
  return "0x" + Math.abs(h).toString(16).padStart(8, "0").slice(0, 8) + "...lj";
}

export interface BuildTokenInput {
  address: string;
  totalValueUSD: number;
  destiny: DestinyAnalysis;
  attachment: AttachmentAnalysis;
  parallel: ParallelAnalysis;
  verdict: VerdictResult;
}

export function buildTokenMetadata(input: BuildTokenInput): LingjingTokenMetadata {
  const { address, totalValueUSD, destiny, attachment, parallel, verdict } = input;
  const stage = calcEvolutionStage(destiny, attachment);
  const tokenId = parseInt(address.slice(-6), 16) % 100000;
  const stars = "★".repeat(stage) + "☆".repeat(5 - stage);

  return {
    name: `灵镜通证 #${String(tokenId).padStart(5, "0")} · ${destiny.primary.name}`,
    description: verdict.text,
    image: `/api/token-image/${address}`,
    external_url: `https://lingjing.xyz/mirror/${address}`,
    attributes: [
      { trait_type: "命格", value: destiny.primary.name },
      { trait_type: "依恋类型", value: attachment.label },
      { trait_type: "进化阶段", value: stage, display_type: "number" },
      { trait_type: "进化星", value: stars },
      { trait_type: "卖飞最痛", value: parallel.largestMissed?.missedGainUSD || 0, display_type: "number" },
      { trait_type: "命格判词", value: destiny.primary.verdict },
    ],
    lingjing: {
      address,
      destinyId: destiny.primary.id,
      destinyName: destiny.primary.name,
      attachmentType: attachment.label,
      evolutionStage: stage,
      largestMissedUSD: parallel.largestMissed?.missedGainUSD || 0,
      mintedAt: Date.now(),
      proofOfBehavior: generateProofOfBehavior(address, destiny.primary.id, totalValueUSD),
    },
  };
}
