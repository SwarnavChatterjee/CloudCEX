import React from "react";
import Link from "next/link";

export default function Home() {
  return (
    <div className="flex flex-col flex-1 bg-[#fafbfc] text-slate-800 font-sans">
      <main className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8 flex flex-col items-center text-center">
        
        {/* Calming tag */}
        <div className="inline-flex items-center gap-1.5 rounded-full bg-sky-50 px-3.5 py-1.5 text-xs font-semibold text-sky-600 shadow-sm shadow-sky-500/5 mb-8">
          <svg className="h-3.5 w-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="3">
            <path strokeLinecap="round" strokeLinejoin="round" d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
          </svg>
          Milestone 1: Secure Infrastructure Active
        </div>

        {/* Hero Section */}
        <h1 className="max-w-3xl text-4xl font-extrabold tracking-tight text-slate-900 sm:text-5xl lg:text-6xl">
          Crypto Trading,{" "}
          <span className="bg-gradient-to-r from-sky-500 via-sky-600 to-teal-500 bg-clip-text text-transparent">
            Reimagined with Serenity
          </span>
        </h1>

        <p className="mx-auto mt-6 max-w-2xl text-lg text-slate-500 leading-relaxed">
          Step into the light of absolute transparency and peace of mind. CloudCEX is built from first principles to provide you with a fast, secure digital asset trading experience, free of noise and complexity.
        </p>

        {/* CTA Button */}
        <div className="mt-8">
          <Link
            href="/dashboard"
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-sky-500 to-teal-500 px-6 py-3.5 text-sm font-semibold text-white shadow-md shadow-sky-500/10 transition-all hover:scale-[1.02] hover:shadow-lg hover:shadow-sky-500/20 active:scale-[0.98]"
          >
            Access Dashboard
            <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
              <path strokeLinecap="round" strokeLinejoin="round" d="M14 5l7 7m0 0l-7 7m7-7H3" />
            </svg>
          </Link>
        </div>

        {/* Inspirational Quote Divider */}
        <div className="my-14 max-w-xl border-l-2 border-sky-400 pl-4 py-1 text-left">
          <p className="italic text-slate-600 font-medium text-base">
            "True strength lies in quiet confidence. In the fast-moving world of digital assets, absolute security and clean execution are the ultimate competitive advantages."
          </p>
          <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider block mt-2">
            The CloudCEX Philosophy
          </span>
        </div>

        {/* Feature Grid / Roadmap */}
        <div className="grid w-full max-w-5xl grid-cols-1 gap-8 sm:grid-cols-3 text-left">
          
          {/* Card 1 */}
          <div className="group rounded-2xl border border-slate-200/60 bg-white p-6 shadow-sm transition-all hover:-translate-y-1 hover:shadow-md">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-sky-50 text-sky-600 transition-colors group-hover:bg-sky-100/80">
              <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                <path strokeLinecap="round" strokeLinejoin="round" d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
              </svg>
            </div>
            <h3 className="mt-4 text-base font-bold text-slate-900">Secure OAuth Sign-In</h3>
            <p className="mt-2 text-sm text-slate-500 leading-relaxed">
              Google-powered secure identity provisioning. Your digital environment is ready in a single click with zero password friction.
            </p>
          </div>

          {/* Card 2 */}
          <div className="group rounded-2xl border border-slate-200/60 bg-white p-6 shadow-sm transition-all hover:-translate-y-1 hover:shadow-md">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-teal-50 text-teal-600 transition-colors group-hover:bg-teal-100/80">
              <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                <path strokeLinecap="round" strokeLinejoin="round" d="M3 10h18M7 15h1m4 0h1m-7 4h12a3 3 0 003-3V8a3 3 0 00-3-3H6a3 3 0 00-3 3v8a3 3 0 003 3z" />
              </svg>
            </div>
            <h3 className="mt-4 text-base font-bold text-slate-900">Auto Exchange Wallet</h3>
            <p className="mt-2 text-sm text-slate-500 leading-relaxed">
              An exchange wallet is automatically generated upon account creation. Check and track addresses securely straight from the dashboard.
            </p>
          </div>

          {/* Card 3 */}
          <div className="group rounded-2xl border border-slate-200/60 bg-white p-6 shadow-sm transition-all hover:-translate-y-1 hover:shadow-md">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600 transition-colors group-hover:bg-indigo-100/80">
              <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                <path strokeLinecap="round" strokeLinejoin="round" d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
              </svg>
            </div>
            <h3 className="mt-4 text-base font-bold text-slate-900">Spot & Swap Engines</h3>
            <p className="mt-2 text-sm text-slate-500 leading-relaxed">
              Upcoming milestones feature ultra-low latency matching systems and liquidity swap contracts, developed step-by-step.
            </p>
          </div>

        </div>

      </main>
    </div>
  );
}
