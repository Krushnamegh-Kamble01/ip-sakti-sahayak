import type { Metadata } from "next";
import { Cormorant_Garamond, Source_Sans_3 } from "next/font/google";
import "./globals.css";

const cormorant = Cormorant_Garamond({
  subsets: ["latin"],
  weight: ["300", "400", "500", "600", "700"],
  variable: "--font-cormorant",
  display: "swap",
});

const sourceSans = Source_Sans_3({
  subsets: ["latin"],
  weight: ["300", "400", "600"],
  variable: "--font-source-sans",
  display: "swap",
});

export const metadata: Metadata = {
  title: "IP Sakti Sahayak",
  description:
    "Your intelligent companion for intellectual property research and guidance.",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html
      lang="en"
      className={`${cormorant.variable} ${sourceSans.variable}`}
      data-scroll-behavior="smooth"
    >
      <body className="bg-[var(--color-ivory)] text-[var(--color-ink)] font-sans antialiased min-h-dvh flex flex-col w-full">
        {children}
      </body>
    </html>
  );
}
