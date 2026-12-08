import type { Metadata } from "next";
import type { ReactNode } from "react";

import "./globals.css";
import { ThemeProvider } from "@/components/ThemeProvider";

export const metadata: Metadata = {
  title: {
    default: "Antikor Kurum 06 | Ankara Kamu Kurumları",
    template: "%s | Antikor Kurum 06",
  },

  description:
    "Ankara merkezli kamu kurumlarının bilgileri, adresleri, konum koordinatları ve açık REST API servisi.",

  applicationName: "Antikor Kurum 06",
  icons: {
    icon: "/brand/logo.png",
    shortcut: "/brand/logo.png",
    apple: "/brand/logo.png",
  },

  keywords: [
    "Antikor",
    "Antikor Kurum 06",
    "Ankara",
    "Kamu Kurumları",
    "Kurum Rehberi",
    "REST API",
    "JSON API",
    "Ankara Cepte",
  ],

  robots: {
    index: true,
    follow: true,
  },

  openGraph: {
    title: "Antikor Kurum 06",
    description: "Ankara Kamu Kurumları Rehberi ve Açık Veri API Servisi.",
    locale: "tr_TR",
    type: "website",
    siteName: "Antikor Kurum 06",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: ReactNode;
}>) {
  return (
    <html lang="tr" data-theme="dark" className="dark" suppressHydrationWarning>
      <body className="min-h-screen antialiased">
        <ThemeProvider>{children}</ThemeProvider>
      </body>
    </html>
  );
}
