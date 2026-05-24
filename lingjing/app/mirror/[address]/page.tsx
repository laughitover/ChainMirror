"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Logo } from "@/components/Logo";
import { DestinyCard } from "@/components/DestinyCard";
import { AttachmentCard } from "@/components/AttachmentCard";
import { ParallelCard } from "@/components/ParallelCard";
import { MatchCard } from "@/components/MatchCard";
import { VerdictCard } from "@/components/VerdictCard";
import { TokenCard } from "@/components/TokenCard";
import { ArrowLeft, Loader2 } from "lucide-react";

import type { DestinyAnalysis } from "@/lib/analyzers/destiny";
import type { AttachmentAnalysis } from "@/lib/analyzers/attachment";
import type { ParallelAnalysis } from "@/lib/analyzers/parallel";
import type { VerdictResult } from "@/lib/analyzers/verdict";
import type { LingjingTokenMetadata } from "@/lib/nft-metadata";

interface AnalysisResponse {
  address: string;
  profile: any;
  destiny: DestinyAnalysis;
  attachment: AttachmentAnalysis;
  parallel: ParallelAnalysis;
  verdict: VerdictResult;
  tokenMetadata: LingjingTokenMetadata;
}

const LOADING_MESSAGES = [
  "正在读取链上行为...",
  "灵镜映出第一面影像 · 命境",
  "灵镜映出第二面影像 · 心境",
  "灵镜映出第三面影像 · 忆境",
  "整合命运总结判词...",
  "铸造你的链上身份...",
];

export default function MirrorPage({ params }: { params: { address: string } }) {
  const router = useRouter();
  const [data, setData] = useState<AnalysisResponse | null>(null);
  const [error, setError] = useState("");
  const [loadingStage, setLoadingStage] = useState(0);

  useEffect(() => {
    let cancelled = false;
    let stageTimer: NodeJS.Timeout;

    // 滚动加载文案
    const advance = () => {
      stageTimer = setTimeout(() => {
        if (!cancelled) {
          setLoadingStage((s) => (s < LOADING_MESSAGES.length - 1 ? s + 1 : s));
          advance();
        }
      }, 1800);
    };
    advance();

    fetch("/api/analyze", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ address: params.address }),
    })
      .then(async (res) => {
        const json = await res.json();
        if (!res.ok) throw new Error(json.error || "Analysis failed");
        return json;
      })
      .then((json) => {
        if (cancelled) return;
        setData(json);
      })
      .catch((err) => {
        if (cancelled) return;
        setError(err.message || "未知错误");
      })
      .finally(() => {
        clearTimeout(stageTimer);
      });

    return () => {
      cancelled = true;
      clearTimeout(stageTimer);
    };
  }, [params.address]);

  if (error) {
    return (
      <main className="min-h-screen bg-mystic flex items-center justify-center p-6">
        <div className="max-w-md text-center">
          <div className="text-6xl mb-4">🪞</div>
          <h1 className="font-serif-zh text-2xl mb-3">灵镜映影失败</h1>
          <p className="text-slate-400 text-sm mb-6">{error}</p>
          <button
            onClick={() => router.push("/")}
            className="px-6 py-2 bg-purple-600 hover:bg-purple-500 rounded-full text-sm transition"
          >
            返回首页
          </button>
        </div>
      </main>
    );
  }

  if (!data) {
    return (
      <main className="min-h-screen bg-mystic flex items-center justify-center p-6">
        <div className="max-w-md text-center">
          <div className="mb-8 flex justify-center">
            <Logo size={120} animated />
          </div>
          <Loader2 className="animate-spin mx-auto mb-6 text-purple-400" size={28} />
          <p className="font-serif-zh text-xl text-white mb-3 transition-all">
            {LOADING_MESSAGES[loadingStage]}
          </p>
          <p className="text-xs text-slate-500 font-mono">{params.address}</p>
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-mystic">
      {/* Header */}
      <header className="px-6 lg:px-12 py-6 flex items-center justify-between border-b border-purple-900/30 sticky top-0 bg-[#0A0518]/80 backdrop-blur-md z-10">
        <button
          onClick={() => router.push("/")}
          className="flex items-center gap-2 text-sm text-slate-300 hover:text-white transition"
        >
          <ArrowLeft size={16} /> 返回
        </button>
        <Logo size={32} withWordmark />
        <div className="text-xs text-slate-500 font-mono hidden sm:block">
          {params.address.slice(0, 6)}...{params.address.slice(-4)}
        </div>
      </header>

      {/* 主内容 */}
      <div className="max-w-3xl mx-auto px-4 lg:px-6 py-8 space-y-8">
        {/* 命境 */}
        <DestinyCard data={data.destiny} address={data.address} />

        {/* 心境 */}
        <AttachmentCard data={data.attachment} />

        {/* 忆境 */}
        <ParallelCard data={data.parallel} />

        {/* 命运总结 */}
        <VerdictCard verdict={data.verdict} destinyName={data.destiny.primary.name} />

        {/* 灵镜通证 */}
        <TokenCard metadata={data.tokenMetadata} destinySymbol={data.destiny.primary.symbol} />

        {/* 缘境 */}
        <MatchCard fromAddress={data.address} />

        {/* 持续镜像提示 */}
        <div className="bg-purple-950/30 border border-purple-900/40 rounded-2xl p-6 text-center">
          <div className="text-2xl mb-2">📿</div>
          <h3 className="font-serif-zh text-lg mb-2">持续镜像</h3>
          <p className="text-sm text-slate-400 leading-relaxed max-w-md mx-auto">
            这一面镜子,只是开始。<br/>
            你的链上行为还在变化,通证会跟着进化。<br/>
            灵镜会在每周一推送你的运势卡,在你冲动下单前,主动提醒。
          </p>
        </div>
      </div>

      {/* Footer */}
      <footer className="px-6 lg:px-12 py-8 mt-12 border-t border-purple-900/30 text-center text-xs text-slate-500">
        <p className="font-serif-zh italic">链上有一个你,自己都没见过</p>
        <p className="mt-2">© 2026 灵镜 · ChainMirror</p>
      </footer>
    </main>
  );
}
