import type { Metadata } from "next";
import { Noto_Sans_Thai, Noto_Sans_JP } from "next/font/google";

const notoSansThai = Noto_Sans_Thai({
  weight: ["400", "500", "600", "700"],
  subsets: ["thai", "latin"],
  variable: "--font-noto-sans-thai",
  display: "swap",
});

const notoSansJP = Noto_Sans_JP({
  weight: ["400", "500", "600", "700"],
  subsets: ["latin"],
  variable: "--font-noto-sans-jp",
  display: "swap",
});

import "./globals.css";

export const metadata: Metadata = {
  title: "Senju (Thailand) Co., Ltd. - Company Car Booking",
  description: "Official Company Car Booking Application for Senju (Thailand) Co., Ltd.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="th" className={`h-full antialiased ${notoSansThai.variable} ${notoSansJP.variable}`}>
      <body className="min-h-full flex flex-col bg-slate-100 text-slate-900">{children}</body>
    </html>
  );
}
