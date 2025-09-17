/**
 * @file Root layout for the Stat application
 * @description Provides the base HTML structure, font loading, and tRPC provider
 * for the App Router. Includes global styles and theme configuration.
 * @requires React - For component functionality
 * @requires TRPCProvider - For tRPC context in App Router
 * @requires Inter font - For typography
 */

import { Inter, Allan } from "next/font/google";
import { Toaster } from "react-hot-toast";
import { TRPCProvider } from "~/components/providers/TRPCProvider";
import { SessionProvider } from "~/components/providers/SessionProvider";
import { NavigationProvider } from "~/components/providers/NavigationProvider";
import "~/styles/globals.css";

// Initialize security checks
import "~/server/utils/env-security";

const inter = Inter({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-inter",
});

const allan = Allan({
  subsets: ["latin"],
  weight: ["400", "700"],
  variable: "--font-allan",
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
    <html lang="en" className={`${inter.variable} ${allan.variable}`}>
      <body className={inter.className}>
        <SessionProvider>
          <NavigationProvider>
            <TRPCProvider>
              {children}
              <Toaster
                position="top-right"
                toastOptions={{
                  duration: 4000,
                  style: {
                    background: '#F8F9FA',
                    color: '#212529',
                    border: '1px solid #E9ECEF',
                    borderRadius: '8px',
                    fontSize: '14px',
                    fontWeight: '500',
                  },
                  success: {
                    iconTheme: {
                      primary: '#00a9be',
                      secondary: '#FFFFFF',
                    },
                  },
                  error: {
                    iconTheme: {
                      primary: '#dc3545',
                      secondary: '#FFFFFF',
                    },
                  },
                }}
              />
            </TRPCProvider>
          </NavigationProvider>
        </SessionProvider>
      </body>
    </html>
  );
}
