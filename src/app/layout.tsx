/**
 * @file Root layout for the Stat application
 * @description Provides the base HTML structure, font loading, and tRPC provider
 * for the App Router. Includes global styles and theme configuration.
 * @requires React - For component functionality
 * @requires TRPCProvider - For tRPC context in App Router
 * @requires Inter font - For typography
 */

import { Inter } from "next/font/google";
import { TRPCProvider } from "~/components/providers/TRPCProvider";
import { SessionProvider } from "~/components/providers/SessionProvider";
import "~/styles/globals.css";

const inter = Inter({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-inter",
});

export const metadata = {
  title: "Stat - Veterinary Data Analysis",
  description: "AI-powered veterinary data analysis and research platform",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className={inter.variable}>
      <body className={inter.className}>
        <SessionProvider>
          <TRPCProvider>
            {children}
          </TRPCProvider>
        </SessionProvider>
      </body>
    </html>
  );
}
