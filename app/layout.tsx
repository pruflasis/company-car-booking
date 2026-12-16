import type { Metadata } from "next";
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
    <html lang="th" className="h-full antialiased">
      <body className="min-h-full flex flex-col bg-slate-100 text-slate-900">{children}</body>
    </html>
  );
}
