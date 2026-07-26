"use client";

import React from "react";
import Link from "next/link";

export default function MarketsPage() {
  return (
    <div className="min-h-screen bg-[#fafbfc] py-16 font-sans">
      <div className="mx-auto max-w-lg px-4">

        {/* Navigation Breadcrumb */}
        <div className="mb-6">
          <Link
            href="/dashboard"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-500 hover:text-sky-600 transition-colors"
          >
            <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
              <path strokeLinecap="round" strokeLinejoin="round" d="M15 19l-7-7 7-7" />
            </svg>
            Back to Dashboard
          </Link>
        </div>

        {/* Markets Coming Soon Card */}
        <div className="overflow-hidden rounded-3xl border border-slate-200/80 bg-white p-8 text-center shadow-xl shadow-slate-100">
          <div className="mx-auto mb-6 flex h-16 w-16 items-center justify-center rounded-2xl bg-sky-50 text-sky-500 ring-8 ring-sky-50/50">
            <svg className="h-8 w-8" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
              <path strokeLinecap="round" strokeLinejoin="round" d="M7 12l3-3 3 3 4-4M8 21l4-4 4 4M3 4h18M4 4h16v12a1 1 0 01-1 1H5a1 1 0 01-1-1V4z" />
            </svg>
          </div>

          <span className="rounded-full bg-sky-50 px-3 py-1 text-xs font-bold text-sky-600 border border-sky-200/60 uppercase tracking-wider">
            Feature In Development
          </span>

          <h1 className="mt-4 text-2xl font-extrabold text-slate-900">Markets Coming Soon</h1>
          
          <p className="mt-2 text-sm text-slate-500 leading-relaxed max-w-xs mx-auto">
            Live order books, real-time candlestick charts, and instant spot market trading features are on the way!
          </p>

          {/* Quick Mock Tickers Preview */}
          <div className="mt-8 divide-y divide-slate-100 rounded-2xl border border-slate-100 bg-slate-50/50 p-4 text-left">
            <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400 mb-2">Upcoming Pairs</p>
            
            <div className="flex items-center justify-between py-2.5">
              <div className="flex items-center gap-2">
                <span className="h-2 w-2 rounded-full bg-emerald-500" />
                <span className="text-xs font-bold text-slate-800">SOL / USDC</span>
              </div>
              <span className="text-xs font-mono font-semibold text-slate-500">Live Orderbook</span>
            </div>

            <div className="flex items-center justify-between py-2.5">
              <div className="flex items-center gap-2">
                <span className="h-2 w-2 rounded-full bg-emerald-500" />
                <span className="text-xs font-bold text-slate-800">BTC / USDC</span>
              </div>
              <span className="text-xs font-mono font-semibold text-slate-500">Spot Chart</span>
            </div>

            <div className="flex items-center justify-between py-2.5">
              <div className="flex items-center gap-2">
                <span className="h-2 w-2 rounded-full bg-emerald-500" />
                <span className="text-xs font-bold text-slate-800">ETH / USDC</span>
              </div>
              <span className="text-xs font-mono font-semibold text-slate-500">Depth Chart</span>
            </div>
          </div>

          <Link
            href="/dashboard"
            className="mt-6 inline-flex w-full items-center justify-center rounded-xl bg-sky-500 py-3 text-sm font-bold text-white shadow-md shadow-sky-200 hover:bg-sky-600 transition-all active:scale-95"
          >
            Return to Dashboard
          </Link>
        </div>

      </div>
    </div>
  );
}
