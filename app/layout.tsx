import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "대전 마케팅 닥터 | 소상공인 AI 로컬 마케팅 프로토타입",
  description:
    "대전 소상공인을 위한 실시간 상권 트렌드 기반 AI 로컬 마케팅 추천 서비스 웹 프로토타입",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="ko">
      <body className="bg-slate-950 text-slate-900 antialiased">
        {children}
      </body>
    </html>
  );
}
