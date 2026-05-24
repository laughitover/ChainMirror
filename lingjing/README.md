# 灵镜 · ChainMirror

> 链上有一个你,自己都没见过

OKX 内部黑客松提案 · 基于 Onchain OS 的链上身份层产品。

## 这是什么

灵镜是一款 Agent 应用。输入钱包地址,它会从**四个不同视角**读出你这辈子的链上人生,并把这一刻的链上身份铸成一枚通证(NFT)。

- 🔮 **命境**(玄学镜)— 用东方玄学解读你的链上行为(夜枭命 / 浮萍格 / 痴情劫…16 命格)
- 💔 **心境**(心理镜)— 用依恋理论分析你和钱的关系
- ⏳ **忆境**(后悔镜)— 算出你年度最痛的卖飞 + 自我安慰模式
- 💘 **缘境**(配对镜)— 输入两个钱包,看你们的链上缘分
- 🪙 **灵镜通证** — 把以上结果铸成 NFT,作为 okx.ai 生态的链上身份凭证

## 技术栈

- Next.js 14 + TypeScript + Tailwind
- Anthropic Claude API(用于命格判词、心境诊断、缘境总结)
- Mock 链上数据(预留 Onchain OS 接入插槽)

## 快速开始

```bash
# 1. 安装依赖
npm install

# 2. 复制环境变量,填入 Anthropic API Key
cp .env.example .env.local
# 编辑 .env.local,填 ANTHROPIC_API_KEY

# 3. 启动开发服务器
npm run dev
# → 打开 http://localhost:3000
```

## 试用样本钱包

首页提供 5 个预设地址,直接展示典型命格,不消耗真实链上调用:

| 地址 | 典型命格 |
|------|---------|
| `0x1111...1111` | 夜枭命 / 浮萍格 |
| `0x2222...2222` | 定海格 |
| `0x3333...3333` | 痴情劫 |
| `0x4444...4444` | 鲸吞格 |
| `0x5555...5555` | 杠杆魂 |

任意有效的以太坊地址都可分析(基于地址 hash 派生稳定的伪随机画像)。

## 项目结构

```
lingjing/
├── app/
│   ├── page.tsx                    # 首页 / 输入钱包
│   ├── mirror/[address]/page.tsx  # 完整四境结果页
│   └── api/
│       ├── analyze/route.ts        # 主分析入口
│       └── match/route.ts          # 缘境配对入口
├── components/                     # 6 个 UI 卡片组件
├── lib/
│   ├── chain-data/
│   │   ├── interface.ts            # 链上数据接口(Onchain OS 适配点)
│   │   └── mock.ts                 # Mock 实现
│   ├── analyzers/                  # 4 个分析器 + 命运总结
│   ├── destinies.ts                # 16 命格定义 + 评分
│   ├── relationships.ts            # 关系类型对照表
│   ├── nft-metadata.ts             # 通证 metadata 生成
│   └── llm.ts                      # Anthropic 调用
└── README.md
```

## 接入 Onchain OS

当前是通用版,链上数据通过 mock 生成。接入真实 Onchain OS 时:

**只改一个文件**:`lib/chain-data/onchainos.ts`(新建)

实现 `ChainDataProvider` 接口,然后在 `lib/chain-data/mock.ts` 的
`getChainDataProvider()` 中切换实现即可:

```typescript
// lib/chain-data/onchainos.ts
import type { ChainDataProvider, ChainProfile } from "./interface";

export class OnchainOSProvider implements ChainDataProvider {
  isValidAddress(address: string): boolean { /* ... */ }
  async getProfile(address: string): Promise<ChainProfile> {
    // 调用 Onchain OS API
    // 转换为 ChainProfile 格式
  }
}
```

接入 NFT 铸造时,改 `components/TokenCard.tsx` 的 `handleMint` 方法,替换为真实 okx.ai SDK 调用即可。

## 部署

### Vercel(推荐)

```bash
npm install -g vercel
vercel
```

环境变量在 Vercel Dashboard 配置:`ANTHROPIC_API_KEY`。

### 自托管

```bash
npm run build
npm start
```

## 与 OKX 生态的契合

灵镜定位为 **okx.ai 生态的链上身份层** —

- 用行为定义身份(Proof of Behavior)
- 用通证承载身份(灵镜通证 · ERC-721)
- 用配对建立连接(缘境匹配池)

未来可作为整个 okx.ai 生态的身份基础设施 — 持有"定海格"通证的用户,可在某 DeFi dApp 获得更优费率;持有"缘分通证"的两人组,可在 DAO 获得组队加分。

## 比赛信息

- 提交期限:2026 年 5 月 15 日
- 详细提交材料见同目录 `灵镜_提交材料.docx`
- 演示视频:[ 待录制 ]

---

*灵镜 · ChainMirror — 链上有一个你,自己都没见过*
