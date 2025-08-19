import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import { ErrorBoundary } from "@/components/ErrorBoundary";
import { SwetrixAnalytics } from "@/components/SwetrixAnalytics";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-sans",
});

export const metadata: Metadata = {
  title: "This Track vs That Track",
  description: "Vote for your favorite F1 tracks in head-to-head matchups until only one remains! Based on the 'This Track vs That Track' video by Matt & Tommy.",
  keywords: ["formula1", "f1", "circuits", "tracks", "voting", "tournament", "bracket", "competition", "grand prix"],
  authors: [{ name: "This Track vs That Track" }],
  openGraph: {
    title: "This Track vs That Track",
    description: "Vote for your favorite F1 tracks in head-to-head matchups until only one remains!",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "This Track vs That Track",
    description: "Vote for your favorite F1 tracks in head-to-head matchups until only one remains!",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="dark">
      <body className={`${inter.variable} font-sans antialiased`}>
        <SwetrixAnalytics />
        <ErrorBoundary>
          {children}
        </ErrorBoundary>
      </body>
    </html>
  );
}
