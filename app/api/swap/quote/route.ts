import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";

// Mainnet Mint Addresses
const TOKEN_MINTS: Record<string, { mint: string; decimals: number }> = {
  SOL: { mint: "So11111111111111111111111111111111111111112", decimals: 9 },
  USDC: { mint: "EPjFWdd5AufqSSqeM2qN1xzybapC8G4wEGGkZwyTDt1v", decimals: 6 },
  USDT: { mint: "Es9vMFrzaCERmJfrF4H2FYD4KCoNkY11McCe8BenwNYB", decimals: 6 },
};

// ── GET /api/swap/quote ───────────────────────────────────────────────────────
export async function GET(request: Request) {
  // 1. Verify authenticated session
  const session = await getServerSession(authOptions);
  if (!session?.user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { searchParams } = new URL(request.url);
  const fromSymbol = searchParams.get("from")?.toUpperCase();
  const toSymbol = searchParams.get("to")?.toUpperCase();
  const amountStr = searchParams.get("amount");
  const slippageBps = searchParams.get("slippageBps") ?? "50"; // default 0.5%

  if (!fromSymbol || !toSymbol || !amountStr) {
    return NextResponse.json(
      { error: "Missing required parameters: from, to, amount" },
      { status: 400 }
    );
  }

  const fromToken = TOKEN_MINTS[fromSymbol];
  const toToken = TOKEN_MINTS[toSymbol];

  if (!fromToken || !toToken) {
    return NextResponse.json(
      { error: `Unsupported swap token pair: ${fromSymbol} -> ${toSymbol}` },
      { status: 400 }
    );
  }

  // Convert decimal amount to atomic integer units (lamports/atomic units)
  const numericAmount = parseFloat(amountStr);
  if (isNaN(numericAmount) || numericAmount <= 0) {
    return NextResponse.json({ error: "Invalid amount" }, { status: 400 });
  }

  const atomicAmount = Math.floor(numericAmount * Math.pow(10, fromToken.decimals));

  try {
    // 2. Query Jupiter API
    const jupiterQuoteUrl = `https://api.jup.ag/swap/v1/quote?inputMint=${fromToken.mint}&outputMint=${toToken.mint}&amount=${atomicAmount}&slippageBps=${slippageBps}`;
    const jupiterRes = await fetch(jupiterQuoteUrl);

    if (!jupiterRes.ok) {
      const errText = await jupiterRes.text();
      console.error("[Jupiter Quote Error]", errText);
      return NextResponse.json(
        { error: "Failed to fetch quote from Jupiter", details: errText },
        { status: jupiterRes.status }
      );
    }

    const quoteResponse = await jupiterRes.json();

    // 3. Convert output atomic amount back to human-readable format
    const outAtomicAmount = parseFloat(quoteResponse.outAmount);
    const outAmountDecimals = outAtomicAmount / Math.pow(10, toToken.decimals);

    return NextResponse.json({
      quoteResponse,
      outAmount: outAmountDecimals,
      priceImpactPct: quoteResponse.priceImpactPct,
    });
  } catch (error: any) {
    console.error("[Swap Quote Route Exception]", error);
    return NextResponse.json(
      { error: error.message || "Internal server error" },
      { status: 500 }
    );
  }
}
