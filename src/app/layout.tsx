import type { Metadata } from "next";
import { Inter, Playfair_Display, Dancing_Script } from "next/font/google";
import "./globals.css";

const inter = Inter({ variable: "--font-inter", subsets: ["latin"], display: "swap" });
const playfair = Playfair_Display({ variable: "--font-playfair", subsets: ["latin"], display: "swap" });
const dancing = Dancing_Script({ variable: "--font-dancing", subsets: ["latin"], display: "swap", weight: ["400","600","700"] });

export const metadata: Metadata = {
  title: "Happy Birthday, Jasper! 🎂",
  description: "A birthday surprise just for you.",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" className={`${inter.variable} ${playfair.variable} ${dancing.variable} h-full antialiased`}>
      <body className="min-h-full bg-[#060612] text-white">{children}</body>
    </html>
  );
}
