import Head from "next/head";
import Link from "next/link";

export default function Home() {
  return (
    <>
      <Head>
        <title>Stat - Veterinary Data Analysis</title>
        <meta name="description" content="AI-powered veterinary data analysis and research platform" />
        <link rel="icon" href="/favicon.ico" />
      </Head>
      <main className="flex min-h-screen flex-col items-center justify-center bg-background">
        <div className="container flex flex-col items-center justify-center gap-12 px-4 py-16">
          <h1 className="text-5xl font-extrabold tracking-tight text-text-primary sm:text-[5rem]">
            <span className="text-primary">Stat</span>
          </h1>
          <p className="text-xl text-text-secondary text-center max-w-2xl">
            AI-powered veterinary data analysis and research platform. 
            Upload medical records, extract insights, and generate research papers.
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
    </>
  );
}

