import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: '定向图例记忆训练系统',
  description: '通过选择题、翻转卡、闪卡三种模式训练定向越野图例的视觉秒认能力',
  keywords: ['定向越野', '图例', '记忆训练', 'ISOM', 'ISSprOM', 'ISCD'],
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="zh-CN">
      <body className="min-h-screen bg-gray-50 antialiased">
        <main className="flex min-h-screen flex-col">
          {children}
        </main>
      </body>
    </html>
  );
}