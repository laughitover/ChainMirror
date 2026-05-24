"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Logo } from "@/components/Logo";
import { ArrowRight, Sparkles, Shuffle } from "lucide-react";

const PRESET_ADDRESSES = [
  { label: "🌙 夜枭命样本", addr: "0x1111111111111111111111111111111111111111" },
  { label: "⚓ 定海格样本", addr: "0x2222222222222222222222222222222222222222" },
  { label: "💔 痴情劫样本", addr: "0x3333333333333333333333333333333333333333" },
  { label: "🐋 鲸吞格样本", addr: "0x4444444444444444444444444444444444444444" },
  { label: "⚡ 杠杆魂样本", addr: "0x5555555555555555555555555555555555555555" },
];

export default function Home() {
  const [address, setAddress] = useState("");
  const [error, setError] = useState("");
  const router = useRouter();

  const isValid = /^0x[a-fA-F0-9]{40}$/.test(address);

  const handleSubmit = () => {
    if (!isValid) {
      setError("请输入有效的以太坊地址(0x 开头,42 位)");
      return;
    }
    setError("");
    router.push(`/mirror/${address}`);
  };

  return (
    <main className="min-h-screen bg-mystic">
      {/* Header */}
      <header className="px-6 lg:px-12 py-6 flex items-center justify-between">
        <Logo size={36} withWordmark />
        <a
          href="https://okx.com"
          target="_blank"
          rel="noopener"
          className="text-xs tracking-widest text-slate-400 hover:text-slate-200 transition"
        >
          POWERED BY OKX · ONCHAIN OS
        </a>
      </header>

      {/* Hero */}
      <section className="px-6 lg:px-12 max-w-3xl mx-auto pt-16 pb-12 text-center">
        <div className="flex justify-center mb-10">
          <Logo size={120} animated />
        </div>

        <h1 className="font-serif-zh text-5xl lg:text-6xl font-bold mb-4 tracking-wide">
          灵镜 · ChainMirror
        </h1>
        <p className="font-serif-zh italic text-xl text-slate-300 mb-3">
          链上有一个你,自己都没见过
        </p>
        <p className="text-sm text-slate-500 mb-12">
          一个钱包,四境照影,见你前世今生
        </p>

        {/* 输入框 */}
        <div className="bg-black/40 border border-purple-900/40 rounded-2xl p-6 backdrop-blur-md">
          <label className="text-xs text-slate-400 tracking-widest uppercase block mb-3">
            输入你的钱包地址
          </label>
          <div className="flex gap-2">
            <input
              type="text"
              value={address}
              onChange={(e) => {
                setAddress(e.target.value.trim());
                setError("");
              }}
              onKeyDown={(e) => e.key === "Enter" && handleSubmit()}
              placeholder="0x..."
              className="flex-1 bg-black/60 border border-purple-900/60 rounded-lg px-4 py-3 font-mono text-sm focus:outline-none focus:border-purple-500 transition"
            />
            <button
              onClick={handleSubmit}
              disabled={!isValid}
              className="bg-purple-600 hover:bg-purple-500 disabled:bg-purple-900 disabled:opacity-50 text-white px-6 rounded-lg flex items-center gap-2 font-medium transition"
            >
              照影 <ArrowRight size={16} />
            </button>
          </div>
          {error && <p className="text-rose-400 text-xs mt-2">{error}</p>}

          {/* 样本钱包 */}
          <div className="mt-6 pt-5 border-t border-purple-900/30">
            <div className="flex items-center gap-2 text-xs text-slate-400 mb-3">
              <Shuffle size={12} /> 没钱包?试试预设样本:
            </div>
            <div className="flex flex-wrap gap-2">
              {PRESET_ADDRESSES.map((p) => (
                <button
                  key={p.addr}
                  onClick={() => setAddress(p.addr)}
                  className="text-xs px-3 py-1.5 rounded-full border border-purple-900/40 hover:border-purple-500 hover:bg-purple-950/30 text-slate-300 transition"
                >
                  {p.label}
                </button>
              ))}
            </div>
          </div>
        </div>

        <p className="text-xs text-slate-500 mt-8 leading-relaxed">
          <Sparkles size={12} className="inline mr-1" />
          灵镜会读取你的链上行为,从玄学、心理、后悔、缘分四个角度,
          <br />
          照出你自己都没见过的链上人格,并铸成一枚链上身份通证。
        </p>
      </section>

      {/* 四境介绍 */}
      <section className="px-6 lg:px-12 max-w-5xl mx-auto py-16">
        <h2 className="font-serif-zh text-2xl text-center mb-2">四面镜子,四种解读视角</h2>
        <p className="text-center text-sm text-slate-500 mb-10">同一份链上数据,从四个角度读出四个你</p>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="bg-purple-950/30 border border-purple-900/50 rounded-xl p-6 text-center">
            <div className="text-2xl mb-2">🔮</div>
            <h3 className="font-serif-zh text-lg mb-1">命境</h3>
            <p className="text-xs text-purple-300 mb-3">玄学镜</p>
            <p className="text-xs text-slate-400 leading-relaxed">
              夜枭命 / 浮萍格 / 痴情劫…
              <br />
              16 种链上命格
            </p>
          </div>
          <div className="bg-rose-950/30 border border-rose-900/50 rounded-xl p-6 text-center">
            <div className="text-2xl mb-2">💔</div>
            <h3 className="font-serif-zh text-lg mb-1">心境</h3>
            <p className="text-xs text-rose-300 mb-3">心理镜</p>
            <p className="text-xs text-slate-400 leading-relaxed">
              依恋类型 + 行为模式
              <br />
              你和钱的关系
            </p>
          </div>
          <div className="bg-blue-950/30 border border-blue-900/50 rounded-xl p-6 text-center">
            <div className="text-2xl mb-2">⏳</div>
            <h3 className="font-serif-zh text-lg mb-1">忆境</h3>
            <p className="text-xs text-blue-300 mb-3">后悔镜</p>
            <p className="text-xs text-slate-400 leading-relaxed">
              年度最痛瞬间
              <br />
              卖飞 + 自我安慰
            </p>
          </div>
          <div className="bg-amber-950/30 border border-amber-900/50 rounded-xl p-6 text-center">
            <div className="text-2xl mb-2">💘</div>
            <h3 className="font-serif-zh text-lg mb-1">缘境</h3>
            <p className="text-xs text-amber-300 mb-3">配对镜</p>
            <p className="text-xs text-slate-400 leading-relaxed">
              双人合盘 + 自动匹配
              <br />
              缘分也是数据
            </p>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="px-6 lg:px-12 py-8 mt-12 border-t border-purple-900/30 text-center text-xs text-slate-500">
        <p className="font-serif-zh italic">链上有一个你,自己都没见过</p>
        <p className="mt-2">© 2026 灵镜 · ChainMirror — 基于 Onchain OS · OKX 内部黑客松提案</p>
      </footer>
    </main>
  );
}
