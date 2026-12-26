import type { Metadata, Viewport } from "next";
import { DM_Sans, Hedvig_Letters_Serif } from "next/font/google";
import "./globals.css";

const dmSans = DM_Sans({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-dm-sans",
  display: "swap",
});

const hedvigSerif = Hedvig_Letters_Serif({
  subsets: ["latin"],
  weight: "400",
  variable: "--font-hedvig-serif",
  display: "swap",
});

export const metadata: Metadata = {
  title: "BrandMedia | Apresentações de Identidade Visual & Marca",
  description:
    "Portal interativo para apresentações comerciais de identidade visual, mentoria e plano de marca.",
};

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#f2f3f6" },
    { media: "(prefers-color-scheme: dark)", color: "#08090c" },
  ],
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="pt-BR"
      suppressHydrationWarning
      className={`${dmSans.variable} ${hedvigSerif.variable}`}
    >
      <body>{children}</body>
    </html>
  );
}
