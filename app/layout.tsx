// app/layout.tsx
import type { Metadata } from "next";
import "./globals.css"; // لو عندك تايلوِند/ستايلات عامة

export const metadata: Metadata = {
  title: "Nawras",
  description: "نَوْرَس — مساعدك الذكي للتوجيهي والقبول الجامعي",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="ar" dir="rtl">
      <body className="min-h-screen bg-white text-zinc-900">
        {children}
      </body>
    </html>
  );
}
