import type { Metadata, Viewport } from "next";
import { Hanken_Grotesk, Ysabeau_Office } from "next/font/google";
import "./globals.css";

const display = Ysabeau_Office({ subsets: ["latin"], variable: "--display" });
const text = Hanken_Grotesk({ subsets: ["latin"], variable: "--text" });

export const metadata: Metadata = {
  title: "Request a quote",
  description: "Post what you need, set a budget in AED and see how many quotes each request has.",
};
export const viewport: Viewport = { themeColor: "#43101f" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${display.variable} ${text.variable}`}>
      <body>{children}</body>
    </html>
  );
}
