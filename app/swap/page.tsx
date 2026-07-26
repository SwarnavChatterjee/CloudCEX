"use client";

import React, { useState, useEffect, useMemo } from "react";
import { useSession, signIn } from "next-auth/react";
import Link from "next/link";

interface TokenOption {
  symbol: string;
  name: string;
  logoColor: string;
}

const TOKENS: TokenOption[] = [
  { symbol: "SOL", name: "Solana", logoColor: "#9945FF" },
  { symbol: "USDC", name: "USD Coin", logoColor: "#2775CA" },
  { symbol: "USDT", name: "Tether USD", logoColor: "#26A17B" },
];

export default function SwapPage() {
  const { data: session, status } = useSession();

  const [fromToken, setFromToken] = useState<TokenOption>(TOKENS[0]); // SOL
  const [toToken, setToToken] = useState<TokenOption>(TOKENS[1]);   // USDC
  const [fromAmount, setFromAmount] = useState<string>("");
  const [slippage, setSlippage] = useState<string>("0.5");

  // Real Jupiter Quote State
  const [quoteResponse, setQuoteResponse] = useState<any>(null);
  const [quoteOutAmount, setQuoteOutAmount] = useState<string>("");
  const [priceImpactPct, setPriceImpactPct] = useState<number | null>(null);
  const [isFetchingQuote, setIsFetchingQuote] = useState<boolean>(false);
  const [quoteError, setQuoteError] = useState<string | null>(null);

  // Execution state
  const [isSwapping, setIsSwapping] = useState<boolean>(false);
  const [swapTxid, setSwapTxid] = useState<string | null>(null);
  const [swapError, setSwapError] = useState<string | null>(null);

  // Fetch real Jupiter quote from backend API
  useEffect(() => {
    setQuoteResponse(null);
    setQuoteOutAmount("");
    setPriceImpactPct(null);
    setQuoteError(null);
    setSwapError(null);

    const numericFrom = parseFloat(fromAmount);
    if (isNaN(numericFrom) || numericFrom <= 0) return;

    setIsFetchingQuote(true);
    const timer = setTimeout(() => {
      const slippageBps = Math.round(parseFloat(slippage) * 100);
      fetch(
        `/api/swap/quote?from=${fromToken.symbol}&to=${toToken.symbol}&amount=${fromAmount}&slippageBps=${slippageBps}`
      )
        .then((res) => res.json())
        .then((data) => {
          if (data.quoteResponse) {
            setQuoteResponse(data.quoteResponse);
            setQuoteOutAmount(data.outAmount.toFixed(4));
            setPriceImpactPct(
              data.priceImpactPct !== null && data.priceImpactPct !== undefined
                ? parseFloat(data.priceImpactPct)
                : null
            );
          } else if (data.error) {
            setQuoteError(data.error || "Failed to fetch live quote");
          }
        })
        .catch((err) => {
          setQuoteError("Network error fetching live quote");
        })
        .finally(() => setIsFetchingQuote(false));
    }, 400);

    return () => clearTimeout(timer);
  }, [fromAmount, fromToken, toToken, slippage]);

  // Swap From & To tokens
  const handleSwitchTokens = () => {
    const temp = fromToken;
    setFromToken(toToken);
    setToToken(temp);
    setFromAmount("");
  };

  // Execute Real On-Chain Swap via Jupiter API
  const handleExecuteSwap = async () => {
    if (!fromAmount || parseFloat(fromAmount) <= 0 || !quoteResponse) return;
    setIsSwapping(true);
    setSwapTxid(null);
    setSwapError(null);

    try {
      const res = await fetch("/api/swap/execute", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ quoteResponse }),
      });

      const data = await res.json();
      if (data.success && data.txid) {
        setSwapTxid(data.txid);
        setFromAmount("");
      } else {
        setSwapError(data.error || "Swap execution failed on-chain.");
      }
    } catch (err: any) {
      setSwapError(err.message || "Failed to execute swap transaction.");
    } finally {
      setIsSwapping(false);
    }
  };

  // ── Loading State ────────────────────────────────────────────────────────
  if (status === "loading") {
    return (
      <div className="flex min-h-[60vh] items-center justify-center bg-[#fafbfc]">
        <div className="flex flex-col items-center gap-4">
          <div className="h-10 w-10 animate-spin rounded-full border-4 border-slate-200 border-t-sky-500" />
          <p className="text-sm font-medium text-slate-500">Connecting to Exchange…</p>
        </div>
      </div>
    );
  }

  // ── Unauthenticated ──────────────────────────────────────────────────────
  if (!session) {
    return (
      <div className="flex min-h-[70vh] items-center justify-center bg-[#fafbfc] px-4">
        <div className="w-full max-w-sm rounded-2xl border border-slate-200/60 bg-white p-8 text-center shadow-sm">
          <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-sky-50 text-sky-500">
            <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
              <path strokeLinecap="round" strokeLinejoin="round" d="M7 16V4m0 0L3 8m4-4l4 4m6 0v12m0 0l4-4m-4 4l-4-4" />
            </svg>
          </div>
          <h2 className="text-xl font-bold text-slate-900">Sign In to Swap</h2>
          <p className="mt-2 text-sm text-slate-500 leading-relaxed">
            Please log in with your Google account to access instant DEX swaps via Jupiter.
          </p>
          <button
            onClick={() => signIn("google")}
            className="mt-6 inline-flex w-full items-center justify-center gap-2.5 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 shadow-sm transition-all hover:bg-slate-50 hover:border-slate-300 active:scale-[0.98]"
          >
            Sign In with Google
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#fafbfc] py-10 font-sans">
      <div className="mx-auto max-w-md px-4">

        {/* Navigation Breadcrumb */}
        <div className="mb-6 flex items-center justify-between">
          <Link
            href="/dashboard"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-500 hover:text-sky-600 transition-colors"
          >
            <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
              <path strokeLinecap="round" strokeLinejoin="round" d="M15 19l-7-7 7-7" />
            </svg>
            Back to Dashboard
          </Link>
          
          {/* Live Jupiter Status */}
          <div className="inline-flex items-center gap-1.5 rounded-full border border-sky-200/60 bg-sky-50 px-3 py-1 text-[11px] font-semibold text-sky-700">
            <span className="h-2 w-2 rounded-full bg-emerald-500 animate-pulse" />
            Jupiter Live DEX Engine
          </div>
        </div>

        {/* Swap Container Card */}
        <div className="rounded-3xl border border-slate-200/80 bg-white p-6 shadow-xl shadow-slate-100">

          {/* Header */}
          <div className="flex items-center justify-between mb-6">
            <div>
              <h1 className="text-lg font-bold text-slate-900">Instant Swap</h1>
              <p className="text-xs text-slate-400">Live Jupiter liquidity routing</p>
            </div>

            {/* Slippage Settings */}
            <div className="flex items-center gap-1 rounded-lg border border-slate-200/70 bg-slate-50 p-1 text-xs font-medium text-slate-600">
              <span className="px-1 text-[10px] text-slate-400 font-semibold uppercase">Slippage:</span>
              {["0.1", "0.5", "1.0"].map((s) => (
                <button
                  key={s}
                  onClick={() => setSlippage(s)}
                  className={`rounded-md px-2 py-0.5 transition-all ${
                    slippage === s
                      ? "bg-white font-bold text-sky-600 shadow-sm"
                      : "hover:text-slate-900"
                  }`}
                >
                  {s}%
                </button>
              ))}
            </div>
          </div>

          {/* ── FROM CARD ──────────────────────────────────────────────────── */}
          <div className="rounded-2xl border border-slate-200/70 bg-slate-50/70 p-4 transition-all focus-within:border-sky-400 focus-within:bg-white focus-within:shadow-sm">
            <div className="flex items-center justify-between text-xs font-medium text-slate-400 mb-2">
              <span>You Pay</span>
              <span>{fromToken.name}</span>
            </div>

            <div className="flex items-center gap-3">
              <input
                type="number"
                placeholder="0.00"
                value={fromAmount}
                onChange={(e) => setFromAmount(e.target.value)}
                className="w-full bg-transparent text-2xl font-bold text-slate-900 outline-none placeholder:text-slate-300"
              />

              {/* Token Selector Dropdown */}
              <div className="relative shrink-0">
                <select
                  value={fromToken.symbol}
                  onChange={(e) => {
                    const selected = TOKENS.find((t) => t.symbol === e.target.value);
                    if (selected) {
                      if (selected.symbol === toToken.symbol) handleSwitchTokens();
                      else setFromToken(selected);
                    }
                  }}
                  className="appearance-none flex items-center gap-2 rounded-xl border border-slate-200 bg-white py-2 pl-3 pr-8 text-sm font-bold text-slate-800 shadow-sm cursor-pointer hover:border-slate-300 focus:outline-none"
                >
                  {TOKENS.map((t) => (
                    <option key={t.symbol} value={t.symbol}>
                      {t.symbol} - {t.name}
                    </option>
                  ))}
                </select>
                <div className="pointer-events-none absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400">
                  <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M19 9l-7 7-7-7" />
                  </svg>
                </div>
              </div>
            </div>
          </div>

          {/* ── SWITCH BUTTON ──────────────────────────────────────────────── */}
          <div className="relative my-2 flex justify-center">
            <button
              onClick={handleSwitchTokens}
              title="Switch Pay and Receive tokens"
              className="z-10 flex h-10 w-10 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-600 shadow-md transition-all hover:bg-sky-50 hover:border-sky-300 hover:text-sky-600 active:scale-90"
            >
              <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2.5">
                <path strokeLinecap="round" strokeLinejoin="round" d="M7 16V4m0 0L3 8m4-4l4 4m6 0v12m0 0l4-4m-4 4l-4-4" />
              </svg>
            </button>
          </div>

          {/* ── TO CARD ────────────────────────────────────────────────────── */}
          <div className="rounded-2xl border border-slate-200/70 bg-slate-50/70 p-4 transition-all">
            <div className="flex items-center justify-between text-xs font-medium text-slate-400 mb-2">
              <span>You Receive (Guaranteed Jupiter Quote)</span>
              <span>{toToken.name}</span>
            </div>

            <div className="flex items-center gap-3">
              <input
                type="text"
                readOnly
                placeholder={isFetchingQuote ? "Fetching live quote..." : "0.00"}
                value={quoteOutAmount}
                className="w-full bg-transparent text-2xl font-bold text-slate-900 outline-none placeholder:text-slate-300"
              />

              {/* Token Selector Dropdown */}
              <div className="relative shrink-0">
                <select
                  value={toToken.symbol}
                  onChange={(e) => {
                    const selected = TOKENS.find((t) => t.symbol === e.target.value);
                    if (selected) {
                      if (selected.symbol === fromToken.symbol) handleSwitchTokens();
                      else setToToken(selected);
                    }
                  }}
                  className="appearance-none flex items-center gap-2 rounded-xl border border-slate-200 bg-white py-2 pl-3 pr-8 text-sm font-bold text-slate-800 shadow-sm cursor-pointer hover:border-slate-300 focus:outline-none"
                >
                  {TOKENS.map((t) => (
                    <option key={t.symbol} value={t.symbol}>
                      {t.symbol} - {t.name}
                    </option>
                  ))}
                </select>
                <div className="pointer-events-none absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400">
                  <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M19 9l-7 7-7-7" />
                  </svg>
                </div>
              </div>
            </div>
          </div>

          {/* Quote details */}
          {typeof priceImpactPct === "number" && !isNaN(priceImpactPct) && (
            <div className="mt-4 rounded-xl border border-slate-100 bg-slate-50/50 p-3 space-y-2 text-xs">
              <div className="flex items-center justify-between text-slate-500">
                <span>Price Impact</span>
                <span className={`font-semibold ${priceImpactPct < 1 ? "text-emerald-600" : "text-amber-500"}`}>
                  {priceImpactPct.toFixed(2)}%
                </span>
              </div>
              <div className="flex items-center justify-between text-slate-500">
                <span>Routing Engine</span>
                <span className="font-bold text-sky-600">Jupiter Direct (Mainnet)</span>
              </div>
            </div>
          )}

          {/* Quote error */}
          {quoteError && (
            <div className="mt-4 rounded-xl border border-amber-200 bg-amber-50 p-3 text-xs font-medium text-amber-700">
              {quoteError}
            </div>
          )}

          {/* Execution error */}
          {swapError && (
            <div className="mt-4 rounded-xl border border-rose-200 bg-rose-50 p-3 text-xs font-medium text-rose-600">
              {swapError}
            </div>
          )}

          {/* Success */}
          {swapTxid && (
            <div className="mt-4 rounded-xl border border-emerald-200 bg-emerald-50 p-3 text-xs font-medium text-emerald-700 flex flex-col gap-1">
              <span className="font-bold">✓ Transaction Submitted to Solana!</span>
              <a
                href={`https://solscan.io/tx/${swapTxid}`}
                target="_blank"
                rel="noreferrer"
                className="text-sky-600 hover:underline text-[11px] font-mono truncate"
              >
                View on Solscan: {swapTxid}
              </a>
            </div>
          )}

          {/* ── SWAP SUBMIT BUTTON ─────────────────────────────────────────── */}
          <button
            disabled={!fromAmount || parseFloat(fromAmount) <= 0 || isSwapping || isFetchingQuote || !quoteResponse}
            onClick={handleExecuteSwap}
            className={`mt-6 flex w-full items-center justify-center gap-2 rounded-2xl py-3.5 text-sm font-bold shadow-md transition-all active:scale-[0.98] ${
              swapTxid
                ? "bg-emerald-500 text-white shadow-emerald-200"
                : !fromAmount || parseFloat(fromAmount) <= 0 || !quoteResponse
                ? "bg-slate-100 text-slate-400 border border-slate-200 shadow-none cursor-not-allowed"
                : isSwapping || isFetchingQuote
                ? "bg-sky-400 text-white cursor-wait"
                : "bg-sky-500 text-white shadow-sky-200 hover:bg-sky-600 hover:shadow-sky-300"
            }`}
          >
            {isSwapping ? (
              <>
                <div className="h-4 w-4 animate-spin rounded-full border-2 border-white border-t-transparent" />
                <span>Executing On-Chain Swap...</span>
              </>
            ) : isFetchingQuote ? (
              "Fetching Best Quote..."
            ) : !fromAmount || parseFloat(fromAmount) <= 0 ? (
              "Enter an Amount"
            ) : !quoteResponse ? (
              "Quote Unavailable"
            ) : (
              `Swap ${fromToken.symbol} to ${toToken.symbol}`
            )}
          </button>

        </div>
      </div>
    </div>
  );
}
