import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "灵镜 · ChainMirror",
  description: "链上有一个你,自己都没见过",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="zh-CN">
      <body>{children}</body>
    </html>
  );
}
