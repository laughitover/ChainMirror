import { callLLM } from "../llm";
import type { DestinyAnalysis } from "./destiny";
import type { AttachmentAnalysis } from "./attachment";
import type { ParallelAnalysis } from "./parallel";

export interface VerdictResult {
  text: string;       // 整合判词
  hashtags: string[]; // 用于分享
}

export async function generateVerdict(
  destiny: DestinyAnalysis,
  attachment: AttachmentAnalysis,
  parallel: ParallelAnalysis,
): Promise<VerdictResult> {
  const prompt = `根据以下三面镜子的输出,生成一段「命运总结判词」。

[命境 · 玄学镜]
主命格:${destiny.primary.name} · ${destiny.primary.englishName}
判词:${destiny.narrative}

[心境 · 心理镜]
依恋类型:${attachment.label}
诊断:${attachment.narrative}

[忆境 · 后悔镜]
最痛瞬间:错过 $${parallel.largestMissed?.missedGainUSD || 0}
判词:${parallel.narrative}

请生成一段「命运总结」,1-2 句话,要求:
1. 必须出现具体数字(钱、占比、次数等)
2. 必须把三个镜子的洞察"压"成一句金句
3. 不是简单堆砌,而是揭示"这三件事是同一件事"
4. 句式参考:「X 命 + Y 型 + 错过 Z — 你不是 A,你是 B。」
5. 文风:辛辣、清醒、带一点温度
6. 不要"建议",不要"未来",只谈"你"

同时给 3 个 # 标签(中文,简短),用于社交分享,例如 #夜枭命 #链上人生 #灵镜照影

返回严格 JSON:
{ "text": "...", "hashtags": ["...", "...", "..."] }`;

  const text = await callLLM(prompt);
  const cleaned = text.replace(/^```(?:json)?\s*/i, "").replace(/\s*```$/, "").trim();
  try {
    const parsed = JSON.parse(cleaned);
    return {
      text: parsed.text || "",
      hashtags: parsed.hashtags || [],
    };
  } catch {
    return {
      text: cleaned,
      hashtags: ["#灵镜", "#链上人生", `#${destiny.primary.name}`],
    };
  }
}
