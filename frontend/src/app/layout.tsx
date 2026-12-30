import type { Metadata } from "next";
import { Inter, Shippori_Mincho, Yuji_Syuku } from "next/font/google";
import "./globals.css";
import { Providers } from "./providers";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
});

const shippori = Shippori_Mincho({
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  variable: "--font-shippori",
});

const yuji = Yuji_Syuku({
  subsets: ["latin"],
  weight: ["400"],
  variable: "--font-yuji",
});

export const metadata: Metadata = {
  title: "RedTeam Platform",
  description: "Simple, calm website safety checks.",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body
        className={`${inter.variable} ${shippori.variable} ${yuji.variable} font-ui antialiased overflow-hidden`}
      >
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
