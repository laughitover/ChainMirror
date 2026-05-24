import Anthropic from "@anthropic-ai/sdk";

let client: Anthropic | null = null;

function getClient(): Anthropic {
  if (!client) {
    const apiKey = process.env.ANTHROPIC_API_KEY;
    if (!apiKey) {
      throw new Error("ANTHROPIC_API_KEY is not set in environment variables");
    }
    client = new Anthropic({ apiKey });
  }
  return client;
}

/**
 * 调用 Claude,返回纯文本
 */
export async function callLLM(prompt: string, opts: {
  system?: string;
  maxTokens?: number;
  model?: string;
} = {}): Promise<string> {
  const c = getClient();
  const response = await c.messages.create({
    model: opts.model || "claude-sonnet-4-5-20250929",
    max_tokens: opts.maxTokens || 1024,
    system: opts.system || "你是一位精通玄学、心理学、加密世界的解读者,文风简练有力,带一点诗意和幽默,但绝不浮夸。",
    messages: [{ role: "user", content: prompt }],
  });
  const text = response.content
    .filter((b): b is Anthropic.TextBlock => b.type === "text")
    .map(b => b.text)
    .join("");
  return text.trim();
}

/**
 * 调用 Claude,期望返回 JSON,自动解析
 */
export async function callLLMJson<T = any>(prompt: string, opts: {
  system?: string;
  maxTokens?: number;
} = {}): Promise<T> {
  const text = await callLLM(prompt, {
    ...opts,
    system: (opts.system || "") + "\n\n返回严格 JSON,不要任何 markdown 标记、不要前缀或后缀文字。",
  });
  // 兼容可能的 ```json ... ``` 包裹
  const cleaned = text.replace(/^```(?:json)?\s*/i, "").replace(/\s*```$/, "").trim();
  try {
    return JSON.parse(cleaned);
  } catch (e) {
    throw new Error("LLM JSON parse failed: " + cleaned.slice(0, 200));
  }
}
