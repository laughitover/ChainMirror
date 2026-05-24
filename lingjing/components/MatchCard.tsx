"use client";

import { useState } from "react";
import type { PairingResult } from "@/lib/analyzers/pairing";
import { Heart, ArrowRightLeft } from "lucide-react";

interface Props {
  fromAddress: string;
}

const SAMPLE_PARTNERS = [
  { label: "🌙 夜枭命", addr: "0x1111111111111111111111111111111111111111" },
  { label: "⚓ 定海格", addr: "0x2222222222222222222222222222222222222222" },
  { label: "💔 痴情劫", addr: "0x3333333333333333333333333333333333333333" },
  { label: "🐋 鲸吞格", addr: "0x4444444444444444444444444444444444444444" },
  { label: "⚡ 杠杆魂", addr: "0x5555555555555555555555555555555555555555" },
];

function shortAddr(a: string): string {
  return `${a.slice(0, 6)}...${a.slice(-4)}`;
}

export function MatchCard({ fromAddress }: Props) {
  const [partnerAddr, setPartnerAddr] = useState("");
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<PairingResult | null>(null);
  const [error, setError] = useState("");

  const handleMatch = async (b: string) => {
    if (!b) return;
    if (b.toLowerCase() === fromAddress.toLowerCase()) {
      setError("不能和自己合盘 — 试试缘分匹配模式");
      return;
    }
    setError("");
    setLoading(true);
    setResult(null);
    try {
      const res = await fetch("/api/match", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ addressA: fromAddress, addressB: b }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Match failed");
      setResult(data);
    } catch (err: any) {
      setError(err?.message || "匹配失败");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="bg-gradient-to-br from-amber-950 to-orange-900 rounded-3xl p-8 lg:p-10 shadow-2xl border border-amber-700/40 text-white relative overflow-hidden">
      <div className="absolute top-0 right-0 w-64 h-64 bg-amber-400/10 blur-3xl rounded-full -translate-y-1/2 translate-x-1/2 pointer-events-none" />

      <div className="flex items-center justify-between mb-6">
        <span className="text-xs tracking-[0.3em] text-amber-200 uppercase">缘境 · 配对镜</span>
        <Heart size={14} className="text-amber-300" />
      </div>

      <h2 className="font-serif-zh text-3xl font-bold mb-2">链上合盘</h2>
      <p className="text-sm text-amber-200/70 mb-6">输入对方钱包地址,看你们的缘分</p>

      {/* 输入 */}
      <div className="flex gap-2 mb-4">
        <input
          type="text"
          value={partnerAddr}
          onChange={(e) => {
            setPartnerAddr(e.target.value.trim());
            setError("");
          }}
          placeholder="0x... 对方的钱包地址"
          className="flex-1 bg-black/40 border border-amber-700/50 rounded-lg px-4 py-2.5 font-mono text-sm focus:outline-none focus:border-amber-400 transition"
        />
        <button
          onClick={() => handleMatch(partnerAddr)}
          disabled={loading || !partnerAddr || !/^0x[a-fA-F0-9]{40}$/.test(partnerAddr)}
          className="bg-amber-500 hover:bg-amber-400 disabled:bg-amber-900 disabled:opacity-50 text-amber-950 font-semibold px-5 rounded-lg flex items-center gap-2 transition"
        >
          {loading ? "测算中..." : "合盘"}
        </button>
      </div>
      {error && <p className="text-rose-300 text-xs mb-3">{error}</p>}

      {/* 样本伴侣 */}
      <div className="flex flex-wrap gap-2 mb-6 text-xs">
        <span className="text-amber-300/70">试试:</span>
        {SAMPLE_PARTNERS.map((p) => (
          <button
            key={p.addr}
            onClick={() => {
              setPartnerAddr(p.addr);
              handleMatch(p.addr);
            }}
            disabled={loading || p.addr.toLowerCase() === fromAddress.toLowerCase()}
            className="px-2.5 py-1 rounded-full border border-amber-700/40 hover:border-amber-400 hover:bg-amber-900/30 text-amber-200 transition disabled:opacity-30 disabled:cursor-not-allowed"
          >
            {p.label}
          </button>
        ))}
      </div>

      {/* 结果 */}
      {result && (
        <div className="space-y-5 mt-6 pt-6 border-t border-amber-800/40 animate-fade-up">
          {/* 主分数 */}
          <div className="text-center">
            <div className="text-xs text-amber-300/70 mb-2">综合契合度</div>
            <div className="text-7xl font-bold text-amber-300 mb-2">{result.scores.overall}</div>
            <div className="font-serif-zh text-xl text-white">{result.relationship.typeName}</div>
            <div className="text-xs tracking-widest text-amber-300/60 mt-1 uppercase">{result.relationship.typeEnglish}</div>
          </div>

          {/* 双方命格 */}
          <div className="flex items-center justify-center gap-4 py-4">
            <div className="text-center">
              <div className="text-xs text-amber-200/60 font-mono">{shortAddr(fromAddress)}</div>
              <div className="font-serif-zh text-lg text-white mt-1">{result.destinyA}</div>
            </div>
            <ArrowRightLeft size={18} className="text-amber-400" />
            <div className="text-center">
              <div className="text-xs text-amber-200/60 font-mono">{shortAddr(partnerAddr)}</div>
              <div className="font-serif-zh text-lg text-white mt-1">{result.destinyB}</div>
            </div>
          </div>

          {/* 5 维度评分 */}
          <div className="bg-black/30 rounded-2xl p-5">
            <div className="text-[10px] tracking-[0.3em] text-amber-200 uppercase mb-3">五维契合度</div>
            <div className="space-y-2.5">
              {[
                { name: "命格契合", value: result.scores.destinyAlignment },
                { name: "风险偏好", value: result.scores.riskAlignment },
                { name: "节奏共振", value: result.scores.rhythmAlignment },
                { name: "持仓重合", value: result.scores.holdingOverlap },
                { name: "时段重合", value: result.scores.timeOverlap },
              ].map((d, i) => (
                <div key={i}>
                  <div className="flex justify-between text-xs mb-1">
                    <span className="text-amber-200/80">{d.name}</span>
                    <span className="text-white font-mono">{d.value}</span>
                  </div>
                  <div className="h-1.5 bg-black/40 rounded-full overflow-hidden">
                    <div
                      className="h-full bg-gradient-to-r from-amber-500 to-amber-300 rounded-full transition-all duration-700"
                      style={{ width: `${d.value}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* 关系判词 */}
          <div className="bg-amber-950/60 rounded-2xl p-5 border border-amber-300/30">
            <div className="text-[10px] tracking-[0.3em] text-amber-200 uppercase mb-2">缘境判词</div>
            <p className="verdict-text text-base text-white leading-relaxed mb-2">「{result.relationship.verdict}」</p>
            <p className="text-sm text-amber-100/80 leading-relaxed">{result.narrative}</p>
          </div>
        </div>
      )}

      {!result && !loading && (
        <div className="text-center py-8 text-amber-300/40 text-sm">
          ↑ 输入或选择对方地址开始合盘
        </div>
      )}
    </div>
  );
}
