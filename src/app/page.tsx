/**
 * @file Homepage for the Stat application
 * @description Landing page that introduces the Stat platform and provides
 * navigation to the main dashboard for veterinary data analysis.
 * @requires React - For component functionality
 * @requires Next.js Link - For client-side navigation
 */

import Link from "next/link";
import Image from "next/image";
import { Logo } from "~/components/ui/Logo";
import { AuthButton } from "~/components/ui/AuthButton";

/**
 * Homepage component
 * Landing page for the Stat veterinary data analysis platform
 * 
 * @returns JSX.Element
 */
export default function HomePage() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center bg-background relative overflow-hidden">
      {/* Background decorations */}
      <div className="absolute top-20 left-20 w-32 h-32 bg-primary/10 rounded-full blur-3xl"></div>
      <div className="absolute bottom-20 right-20 w-40 h-40 bg-primary/5 rounded-full blur-3xl"></div>
      <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-96 h-96 bg-primary/5 rounded-full blur-3xl -z-10"></div>

      {/* Auth Button in top right corner */}
      <div className="absolute top-6 right-6 z-10">
        <AuthButton variant="secondary" size="sm" />
      </div>
      
      <div className="container flex flex-col items-center justify-center gap-12 px-4 py-16 relative">
        {/* Logo and Title */}
        <div className="flex items-center gap-4 mb-4">
          <div className="h-32 w-32 sm:h-40 sm:w-40">
            <Image
              src="/logo2.png"
              alt="Stat - AI-powered veterinary data analysis"
              width={160}
              height={160}
              className="w-full h-full object-contain"
              priority
            />
          </div>
          <h1 className="text-5xl font-extrabold tracking-tight text-text-primary sm:text-[5rem] text-center">
            Stat
          </h1>
        </div>
        
        {/* Tagline */}
        <p className="text-4xl font-medium text-primary text-center mb-4 lowercase font-allan">
          when you need your stats stat
        </p>
        
        {/* User Profile Display */}
        <div className="mb-6">
          <AuthButton variant="secondary" size="sm" showProfile={true} />
        </div>
        
        <p className="text-xl text-text-secondary text-center max-w-2xl">
          AI-powered veterinary data analysis and research platform. 
          Upload medical records, extract insights, and generate research papers.
        </p>
        
        <div className="flex gap-4">
          <Link
            className="flex items-center gap-2 rounded-xl bg-primary px-8 py-4 text-white font-medium hover:bg-primary/90 transition-all shadow-lg hover:shadow-xl transform hover:scale-105"
            href="/uploads"
          >
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7l5 5m0 0l-5 5m5-5H6" />
            </svg>
            Get Started
          </Link>
        </div>
        
        {/* Feature highlights */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mt-8 max-w-4xl">
          <div className="text-center p-6 bg-surface rounded-xl border border-primary/20">
            <div className="w-16 h-16 bg-primary/20 rounded-lg flex items-center justify-center mx-auto mb-3">
              <svg className="w-8 h-8 text-primary" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12" />
              </svg>
            </div>
            <h3 className="font-semibold text-text-primary mb-2">Smart Upload</h3>
            <p className="text-text-secondary text-sm">AI automatically extracts data from medical records</p>
          </div>
          
          <div className="text-center p-6 bg-surface rounded-xl border border-primary/20">
            <div className="w-16 h-16 bg-primary/20 rounded-lg flex items-center justify-center mx-auto mb-3">
              <svg className="w-8 h-8 text-primary" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
              </svg>
            </div>
            <h3 className="font-semibold text-text-primary mb-2">Data Analysis</h3>
            <p className="text-text-secondary text-sm">Statistical insights and correlation detection</p>
          </div>
          
          <div className="text-center p-6 bg-surface rounded-xl border border-primary/20">
            <div className="w-16 h-16 bg-primary/20 rounded-lg flex items-center justify-center mx-auto mb-3">
              <svg className="w-8 h-8 text-primary" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
              </svg>
            </div>
            <h3 className="font-semibold text-text-primary mb-2">Research Papers</h3>
            <p className="text-text-secondary text-sm">Generate publication-ready research documents</p>
          </div>
        </div>
      </div>
    </main>
  );
}
