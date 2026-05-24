"use client";

import { useState } from "react";
import type { LingjingTokenMetadata } from "@/lib/nft-metadata";
import { Sparkles, Lock, Loader2, Check } from "lucide-react";

interface Props {
  metadata: LingjingTokenMetadata;
  destinySymbol: string;
}

export function TokenCard({ metadata, destinySymbol }: Props) {
  const [minting, setMinting] = useState(false);
  const [minted, setMinted] = useState(false);

  const stage = metadata.lingjing.evolutionStage;
  const stars = "★".repeat(stage) + "☆".repeat(5 - stage);

  const handleMint = async () => {
    setMinting(true);
    // 模拟 mint 流程(等接入 okx.ai SDK 后改这里)
    await new Promise((r) => setTimeout(r, 2200));
    setMinting(false);
    setMinted(true);
  };

  const tokenIdMatch = metadata.name.match(/#(\d+)/);
  const tokenId = tokenIdMatch ? tokenIdMatch[1] : "00000";

  return (
    <div className="bg-gradient-to-br from-slate-900 to-slate-950 rounded-3xl p-8 lg:p-10 shadow-2xl border border-amber-300/40 text-white relative overflow-hidden">
      <div className="absolute top-0 right-0 w-64 h-64 bg-amber-400/10 blur-3xl rounded-full -translate-y-1/2 translate-x-1/2 pointer-events-none" />

      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <span className="text-xs tracking-[0.3em] text-amber-200 uppercase">灵镜通证 · #{tokenId}</span>
        <span className="text-[10px] tracking-widest text-amber-300/60 uppercase">Proof of Behavior</span>
      </div>

      {/* 通证主体视觉 */}
      <div className="relative max-w-sm mx-auto aspect-square mb-6">
        <div className="absolute inset-0 rounded-2xl bg-gradient-to-br from-purple-900 via-purple-700 to-purple-500 border-2 border-amber-300 shadow-2xl">
          {/* 内边框 */}
          <div className="absolute inset-3 rounded-xl border border-amber-300/40" />

          {/* OKX 水印 */}
          <div className="absolute top-3 left-0 right-0 text-center text-[8px] tracking-[0.4em] text-amber-300/70">
            OKX · CHAINMIRROR · ON-CHAIN PROOF
          </div>

          {/* 中央命字 */}
          <div className="absolute inset-0 flex flex-col items-center justify-center">
            <div className="relative w-32 h-32 flex items-center justify-center">
              <div className="absolute inset-0 rounded-full border border-amber-300/50" />
              <div className="absolute inset-3 rounded-full border border-amber-300/30" />
              <span className="font-serif-zh text-7xl font-light text-amber-300 select-none">
                {destinySymbol}
              </span>
            </div>
            <div className="mt-4 text-amber-300 text-sm tracking-[0.3em]">{stars}</div>
            <div className="mt-3 text-center">
              <div className="font-serif-zh text-xl font-bold tracking-wide">
                {metadata.lingjing.destinyName}
              </div>
              <div className="text-[10px] tracking-[0.3em] text-amber-300/70 mt-1 uppercase">
                {metadata.lingjing.attachmentType.replace(/[·•・]/g, "·")}
              </div>
            </div>
          </div>

          {/* 底部铸造时间 */}
          <div className="absolute bottom-3 left-0 right-0 text-center text-[8px] tracking-[0.3em] text-amber-300/60">
            MINTED · {new Date(metadata.lingjing.mintedAt).toISOString().slice(0, 10).replace(/-/g, ".")}
          </div>
        </div>
      </div>

      {/* 属性表 */}
      <div className="grid grid-cols-2 gap-2 mb-6">
        {metadata.attributes.slice(0, 4).map((a, i) => (
          <div key={i} className="bg-purple-950/40 rounded-lg px-3 py-2 border border-purple-700/30">
            <div className="text-[10px] text-purple-300/70 uppercase tracking-wider">{a.trait_type}</div>
            <div className="text-sm font-medium text-white mt-0.5 truncate">{a.value}</div>
          </div>
        ))}
      </div>

      {/* PoB 标签 */}
      <div className="bg-purple-950/40 border border-purple-700/40 rounded-xl px-4 py-3 mb-6 flex items-center gap-3">
        <div className="w-9 h-9 rounded-full bg-purple-700 flex items-center justify-center shrink-0">
          <Lock size={14} className="text-amber-300" />
        </div>
        <div className="flex-1 min-w-0">
          <div className="text-xs font-medium text-amber-200">Proof of Behavior · 行为证明</div>
          <div className="text-[10px] text-purple-300/70 mt-0.5">基于 Onchain OS · 不可买卖 · 仅可修炼</div>
        </div>
        <code className="font-mono text-[10px] text-amber-300/60 hidden sm:block">
          {metadata.lingjing.proofOfBehavior}
        </code>
      </div>

      {/* CTA */}
      <button
        onClick={handleMint}
        disabled={minting || minted}
        className={`w-full py-3.5 rounded-full font-semibold transition flex items-center justify-center gap-2 ${
          minted
            ? "bg-emerald-500 text-emerald-950"
            : "bg-gradient-to-r from-amber-400 to-amber-500 hover:from-amber-300 hover:to-amber-400 text-amber-950"
        }`}
      >
        {minting && <><Loader2 size={16} className="animate-spin" /> 正在铸造...</>}
        {minted && <><Check size={16} /> 已铸造 · 你的链上身份已确立</>}
        {!minting && !minted && <><Sparkles size={16} /> 铸造灵镜通证</>}
      </button>

      <p className="text-[10px] text-center text-purple-300/50 mt-3">
        ⚠️ 本演示版 mint 仅生成 metadata,真实上链需接入 Onchain OS / okx.ai SDK
      </p>
    </div>
  );
}
