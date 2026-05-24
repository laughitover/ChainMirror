"use client";

import { useState } from "react";
import type { VerdictResult } from "@/lib/analyzers/verdict";
import { Share2, Copy, Check } from "lucide-react";

interface Props {
  verdict: VerdictResult;
  destinyName: string;
}

export function VerdictCard({ verdict, destinyName }: Props) {
  const [copied, setCopied] = useState(false);

  const shareText = `${verdict.text}\n\n${verdict.hashtags.join(" ")}\n\n— 灵镜 · ChainMirror\n链上有一个你,自己都没见过`;

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(shareText);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      /* ignore */
    }
  };

  return (
    <div className="bg-gradient-to-br from-slate-900 via-purple-950 to-slate-900 rounded-3xl p-8 lg:p-12 shadow-2xl border border-amber-300/40 text-white relative overflow-hidden">
      {/* 装饰光晕 */}
      <div className="absolute inset-0 pointer-events-none">
        <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-amber-400/10 blur-3xl rounded-full" />
        <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-purple-400/10 blur-3xl rounded-full" />
      </div>

      <div className="relative">
        {/* Header */}
        <div className="text-center mb-6">
          <div className="text-[10px] tracking-[0.5em] text-amber-300 uppercase mb-2">FINAL VERDICT</div>
          <h2 className="font-serif-zh text-3xl font-bold">命 运 总 结</h2>
        </div>

        {/* 分隔 */}
        <div className="divider-gold mb-8" />

        {/* 主判词 */}
        <div className="text-center max-w-2xl mx-auto mb-8">
          <p className="verdict-text text-xl lg:text-2xl leading-loose text-white">
            「{verdict.text}」
          </p>
        </div>

        {/* 标签 */}
        {verdict.hashtags.length > 0 && (
          <div className="flex flex-wrap justify-center gap-2 mb-8">
            {verdict.hashtags.map((tag, i) => (
              <span
                key={i}
                className="text-xs px-3 py-1 rounded-full bg-amber-300/10 border border-amber-300/30 text-amber-200"
              >
                {tag}
              </span>
            ))}
          </div>
        )}

        {/* 分隔 */}
        <div className="divider-gold mb-8" />

        {/* CTA */}
        <div className="flex flex-wrap justify-center gap-3">
          <button
            onClick={handleCopy}
            className="flex items-center gap-2 px-5 py-2.5 bg-white/10 hover:bg-white/20 rounded-full transition text-sm border border-white/20"
          >
            {copied ? <Check size={14} /> : <Copy size={14} />}
            {copied ? "已复制" : "复制判词"}
          </button>
          <button
            onClick={() => {
              if (navigator.share) {
                navigator.share({
                  title: `灵镜 · ${destinyName}`,
                  text: shareText,
                });
              } else {
                handleCopy();
              }
            }}
            className="flex items-center gap-2 px-5 py-2.5 bg-amber-400 hover:bg-amber-300 text-amber-950 font-semibold rounded-full transition text-sm"
          >
            <Share2 size={14} />
            分享我的命格
          </button>
        </div>
      </div>
    </div>
  );
}
