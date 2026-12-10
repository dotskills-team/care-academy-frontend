import "./globals.css";
import { Inter } from "next/font/google";
import { site } from "@/lib/data";
import type { Metadata } from "next";

const inter = Inter({ subsets: ["latin"], variable: "--font-sans" });

export const metadata: Metadata = {
  title: {
    default: site.fullName,
    template: `%s | ${site.fullName}`,
  },
  description: site.tagline,
  verification: {
    google: "vkPH-3F0xvPxSigPHFJ54SPgj0pKzAP06scrLU6gPKA",
  },
  metadataBase: new URL(`https://${site.domain}`),
  keywords: ["study in Europe", "study abroad", "Bangladesh", "education consultancy", "universities", "scholarships", "visa"],
};

// Root layout is intentionally bare. Public chrome lives in (public)/layout.js,
// the admin shell lives in admin/(panel)/layout.js.
export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={inter.variable} suppressHydrationWarning>
      <body className="min-h-screen bg-white font-sans text-slate-800 antialiased">{children}</body>
    </html>
  );
}
