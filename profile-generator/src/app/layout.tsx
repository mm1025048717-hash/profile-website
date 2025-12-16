import type { Metadata } from "next";
import { Inter, JetBrains_Mono } from "next/font/google";
import { Toaster } from "@/components/ui/sonner";
import "./globals.css";

// 使用 next/font 加载字体（性能更优）
const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ["latin"],
  variable: "--font-jetbrains",
  display: "swap",
});

export const metadata: Metadata = {
  title: "ProfileAI - AI驱动的个人网站生成器",
  description: "上传简历或个人信息，AI自动解析生成专业的个人网站。支持社交媒体、作品展示、视频嵌入等多模态内容。",
  keywords: ["个人网站", "简历", "AI", "RAG", "知识库", "作品集"],
  authors: [{ name: "ProfileAI Team" }],
  openGraph: {
    title: "ProfileAI - AI驱动的个人网站生成器",
    description: "一键生成专业个人网站",
    type: "website",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="zh-CN" className={`${inter.variable} ${jetbrainsMono.variable}`}>
      <body className="antialiased">
        {children}
        <Toaster position="top-center" richColors />
      </body>
    </html>
  );
}
