import type { Metadata } from 'next';
import { Vazirmatn } from 'next/font/google';
import './globals.css';

const vazirmatn = Vazirmatn({ subsets: ['arabic'], display: 'swap' });

export const metadata: Metadata = {
  title: "NetWay Panel",
  description: "Advanced Proxy Management Panel",
  manifest: "/manifest.json",
  themeColor: "#06b6d4",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="fa" dir="rtl" className="dark">
      <body className={`${vazirmatn.className} bg-black text-slate-50 antialiased min-h-screen selection:bg-cyan-500/30`}>
        {children}
      </body>
    </html>
  );
}
