/**
 * @file Homepage for the Stat application
 * @description Landing page that introduces the Stat platform and provides
 * navigation to the main dashboard for veterinary data analysis.
 * @requires React - For component functionality
 * @requires Next.js Link - For client-side navigation
 */

import Link from "next/link";

/**
 * Homepage component
 * Landing page for the Stat veterinary data analysis platform
 * 
 * @returns JSX.Element
 */
export default function HomePage() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center bg-background">
      <div className="container flex flex-col items-center justify-center gap-12 px-4 py-16">
        <h1 className="text-5xl font-extrabold tracking-tight text-text-primary sm:text-[5rem]">
          <span className="text-primary">Stat</span>
        </h1>
        <p className="text-xl text-text-secondary text-center max-w-2xl">
          <span className="text-primary font-medium">AI-powered</span> veterinary data analysis and research platform. 
          Upload medical records, <span className="text-primary font-medium">extract insights</span>, and generate research papers.
        </p>
        <div className="flex gap-4">
          <Link
            className="flex items-center gap-2 rounded-lg bg-primary px-6 py-3 text-white font-medium hover:opacity-90 transition-opacity"
            href="/dashboard"
          >
            Get Started →
          </Link>
        </div>
      </div>
    </main>
  );
}
