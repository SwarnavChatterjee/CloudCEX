"use client";

import React, { useState, useEffect } from "react";
import { useSession, signIn } from "next-auth/react";
import Image from "next/image";
import Link from "next/link";

interface Token {
  symbol: string;
  name: string;
  balance: number;
  decimals: number;
  logoColor: string;
}

function ActionButton({
  icon,
  label,
  onClick,
  primary = false,
}: {
  icon: React.ReactNode;
  label: string;
  onClick?: () => void;
  primary?: boolean;
}) {
  return (
    <button
      onClick={onClick}
      className={`group flex flex-col items-center gap-2 rounded-2xl px-8 py-4 text-sm font-semibold transition-all duration-150 active:scale-95 ${
        primary
          ? "bg-sky-500 text-white shadow-md shadow-sky-200 hover:bg-sky-600 hover:shadow-sky-300"
          : "bg-white text-slate-700 border border-slate-200 shadow-sm hover:bg-slate-50 hover:border-slate-300 hover:shadow"
      }`}
    >
      <span className={`text-xl ${primary ? "text-white" : "text-slate-500 group-hover:text-sky-500"}`}>
        {icon}
      </span>
      <span className="tracking-wide">{label}</span>
    </button>
  );
}

function TokenLogo({ symbol, color }: { symbol: string; color: string }) {
  return (
    <div
      className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-xs font-bold text-white shadow-sm"
      style={{ backgroundColor: color }}
    >
      {symbol.slice(0, 3)}
    </div>
  );
}

export default function Dashboard() {
  const { data: session, status } = useSession();
  const [copied, setCopied] = useState(false);
  const [tokens, setTokens] = useState<Token[]>([]);
  const [tokensLoading, setTokensLoading] = useState(false);
  const [publicKey, setPublicKey] = useState(session?.user?.walletAddress ?? "");

  // Update publicKey if session updates
  useEffect(() => {
    if (session?.user?.walletAddress) {
      setPublicKey(session.user.walletAddress);
    }
  }, [session?.user?.walletAddress]);

  // Fetch real on-chain SPL tokens
  useEffect(() => {
    if (!session?.user) return;
    setTokensLoading(true);
    fetch("/api/wallet/tokens")
      .then((r) => r.json())
      .then((data) => {
        if (data.tokens) setTokens(data.tokens);
        if (data.walletAddress) setPublicKey(data.walletAddress);
      })
      .catch(() => {})
      .finally(() => setTokensLoading(false));
  }, [session?.user]);

  // ── Loading ───────────────────────────────────────────────────────────────
  if (status === "loading") {
    return (
      <div className="flex min-h-[60vh] items-center justify-center bg-[#fafbfc]">
        <div className="flex flex-col items-center gap-4">
          <div className="h-10 w-10 animate-spin rounded-full border-4 border-slate-200 border-t-sky-500" />
          <p className="text-sm font-medium text-slate-500">Securing your session…</p>
        </div>
      </div>
    );
  }

  // ── Unauthenticated ───────────────────────────────────────────────────────
  if (status === "unauthenticated" || !session) {
    return (
      <div className="flex min-h-[70vh] items-center justify-center bg-[#fafbfc] px-4">
        <div className="w-full max-w-sm rounded-2xl border border-slate-200/60 bg-white p-8 text-center shadow-sm">
          <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-amber-50 text-amber-500">
            <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
              <path strokeLinecap="round" strokeLinejoin="round" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
            </svg>
          </div>
          <h2 className="text-xl font-bold text-slate-900">Google Authentication Necessary</h2>
          <p className="mt-2 text-sm text-slate-500 leading-relaxed">
            Please sign in with your Google account to access your CloudCEX exchange wallet and view your on-chain assets.
          </p>
          <button
            onClick={() => signIn("google")}
            className="mt-6 inline-flex w-full items-center justify-center gap-2.5 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 shadow-sm transition-all hover:bg-slate-50 hover:border-slate-300 active:scale-[0.98]"
          >
            <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none">
              <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4" />
              <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853" />
              <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z" fill="#FBBC05" />
              <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z" fill="#EA4335" />
            </svg>
            Sign In with Google
          </button>
        </div>
      </div>
    );
  }

  const handleCopy = () => {
    if (!publicKey) return;
    navigator.clipboard.writeText(publicKey);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const shortAddress = publicKey
    ? `${publicKey.slice(0, 6)}...${publicKey.slice(-6)}`
    : "Not available";

  return (
    <div className="min-h-screen bg-[#fafbfc] font-sans">
      <div className="mx-auto max-w-6xl px-4 py-10">

        {/* ── Main Two-Column Grid ────────────────────────────────────────────── */}
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">

          {/* ── LEFT COLUMN (Spans 2) ────────────────────────────────────────── */}
          <div className="flex flex-col gap-6 lg:col-span-2">

            {/* Profile + Wallet Card */}
            <div className="overflow-hidden rounded-3xl border border-slate-200/60 bg-white shadow-sm">
              <div className="h-24 w-full bg-gradient-to-r from-sky-400 via-sky-500 to-teal-400" />

              <div className="flex flex-col items-center px-6 pb-8 -mt-12">
                {/* Avatar */}
                <div className="h-24 w-24 overflow-hidden rounded-full ring-4 ring-white shadow-md">
                  {session.user?.image ? (
                    <Image
                      src={session.user.image}
                      alt={session.user.name ?? "Profile"}
                      width={96}
                      height={96}
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    <div className="flex h-full w-full items-center justify-center bg-gradient-to-br from-sky-400 to-teal-500 text-2xl font-bold text-white">
                      {session.user?.name?.[0]?.toUpperCase() ?? "?"}
                    </div>
                  )}
                </div>

                <h1 className="mt-3 text-xl font-bold text-slate-900">{session.user?.name}</h1>
                <p className="text-sm text-slate-400">{session.user?.email}</p>

                {/* Public Key Pill */}
                {publicKey && (
                  <div className="mt-6 flex flex-col items-center">
                    <span className="text-xs font-semibold uppercase tracking-wider text-slate-400 mb-1">
                      Exchange Wallet Address
                    </span>
                    <button
                      onClick={handleCopy}
                      title="Click to copy your Solana exchange wallet address"
                      className="inline-flex items-center gap-2 rounded-full border border-slate-200 bg-slate-50 px-4 py-2 text-xs font-mono text-slate-600 transition-all hover:border-sky-300 hover:bg-sky-50 hover:text-sky-600 active:scale-95"
                    >
                      <svg className="h-3.5 w-3.5 text-sky-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                        <path strokeLinecap="round" strokeLinejoin="round" d="M3 10h18M7 15h1m4 0h1m-7 4h12a3 3 0 003-3V8a3 3 0 00-3-3H6a3 3 0 00-3 3v8a3 3 0 003 3z" />
                      </svg>
                      {shortAddress}
                      {copied ? (
                        <span className="text-teal-600 font-semibold">✓ Copied!</span>
                      ) : (
                        <svg className="h-3 w-3" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                          <path strokeLinecap="round" strokeLinejoin="round" d="M8 5H6a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2v-1M8 5a2 2 0 002 2h2a2 2 0 002-2M8 5a2 2 0 012-2h2a2 2 0 012 2" />
                        </svg>
                      )}
                    </button>
                  </div>
                )}

                {/* Action Buttons */}
                <div className="mt-8 flex flex-wrap items-center justify-center gap-4">
                  <ActionButton
                    primary
                    icon={
                      <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                        <path strokeLinecap="round" strokeLinejoin="round" d="M7 16V4m0 0L3 8m4-4l4 4m6 0v12m0 0l4-4m-4 4l-4-4" />
                      </svg>
                    }
                    label="Instant Swap"
                    onClick={() => (window.location.href = "/swap")}
                  />
                  <ActionButton
                    icon={
                      <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                        <path strokeLinecap="round" strokeLinejoin="round" d="M8 16H6a2 2 0 01-2-2V6a2 2 0 012-2h8a2 2 0 012 2v2m-6 12h8a2 2 0 002-2v-8a2 2 0 00-2-2h-8a2 2 0 00-2 2v8a2 2 0 002 2z" />
                      </svg>
                    }
                    label="Copy Address"
                    onClick={handleCopy}
                  />
                </div>
              </div>
            </div>

            {/* Funds / Token Balances Card */}
            <div className="rounded-2xl border border-slate-200/60 bg-white p-6 shadow-sm">
              <h2 className="mb-4 text-base font-bold text-slate-900">On-Chain Asset Holdings</h2>

              {tokensLoading ? (
                <div className="flex flex-col gap-3">
                  {[1, 2, 3].map((i) => (
                    <div key={i} className="flex items-center gap-3 py-2">
                      <div className="h-10 w-10 animate-pulse rounded-full bg-slate-100" />
                      <div className="flex-1 space-y-2">
                        <div className="h-3.5 w-24 animate-pulse rounded bg-slate-100" />
                        <div className="h-3 w-16 animate-pulse rounded bg-slate-100" />
                      </div>
                      <div className="h-4 w-20 animate-pulse rounded bg-slate-100" />
                    </div>
                  ))}
                </div>
              ) : (
                <div className="divide-y divide-slate-100">
                  {tokens.map((token) => (
                    <div key={token.symbol} className="flex items-center justify-between py-3.5 first:pt-0 last:pb-0">
                      <div className="flex items-center gap-3">
                        <TokenLogo symbol={token.symbol} color={token.logoColor} />
                        <div>
                          <p className="text-sm font-semibold text-slate-900">{token.name}</p>
                          <p className="text-xs text-slate-400">{token.symbol}</p>
                        </div>
                      </div>
                      <div className="text-right">
                        <p className="text-sm font-bold text-slate-900">
                          {token.balance.toLocaleString(undefined, {
                            minimumFractionDigits: 2,
                            maximumFractionDigits: token.symbol === "SOL" ? 6 : 2,
                          })}
                        </p>
                        <p className="text-xs text-slate-400">{token.symbol}</p>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* ── RIGHT COLUMN — Activity ────────────────────────────────────────── */}
          <div className="lg:col-span-1">
            <div className="sticky top-24 rounded-2xl border border-slate-200/60 bg-white p-6 shadow-sm">
              <h2 className="mb-4 text-base font-bold text-slate-900">On-Chain Activity</h2>

              <div className="flex flex-col items-center py-8 text-center">
                <svg className="mb-3 h-8 w-8 text-slate-300" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="1.5">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
                </svg>
                <p className="text-sm font-medium text-slate-400">No on-chain activity yet</p>
                <p className="mt-1 text-xs text-slate-300">Your Jupiter swap transactions will appear here</p>
              </div>
            </div>
          </div>

        </div>
      </div>
    </div>
  );
}
