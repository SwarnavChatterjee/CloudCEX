import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import {
    Connection,
    PublicKey,
    LAMPORTS_PER_SOL,
} from "@solana/web3.js";
import { getAssociatedTokenAddress } from "@solana/spl-token";

// ── Token Mint Addresses (Solana Mainnet) ──────────────────────────────────────
const MINTS = {
    USDC: new PublicKey("EPjFWdd5AufqSSqeM2qN1xzybapC8G4wEGGkZwyTDt1v"),
    USDT: new PublicKey("Es9vMFrzaCERmJfrF4H2FYD4KCoNkY11McCe8BenwNYB"),
};

// ── Helper: fetch ATA balance safely (returns 0 if account doesn't exist on-chain) ─────
async function getAtaBalance(
    connection: Connection,
    mint: PublicKey,
    owner: PublicKey
): Promise<number> {
    try {
        const ata = await getAssociatedTokenAddress(mint, owner);
        const balance = await connection.getTokenAccountBalance(ata);
        return balance.value.uiAmount ?? 0;
    } catch {
        return 0;
    }
}

// ── GET /api/wallet/tokens ────────────────────────────────────────────────────
export async function GET() {
    // 1. Verify authenticated user session
    const session = await getServerSession(authOptions);
    if (!session?.user?.walletAddress) {
        return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    // 2. Query real on-chain balances from Solana RPC
    const ownerPubkey = new PublicKey(session.user.walletAddress);
    const rpcUrl = process.env.SOLANA_RPC_URL ?? "https://api.mainnet-beta.solana.com";
    const connection = new Connection(rpcUrl, "confirmed");

    const [solLamports, usdcBalance, usdtBalance] = await Promise.all([
        connection.getBalance(ownerPubkey),
        getAtaBalance(connection, MINTS.USDC, ownerPubkey),
        getAtaBalance(connection, MINTS.USDT, ownerPubkey),
    ]);

    return NextResponse.json({
        tokens: [
            { symbol: "SOL",  name: "Solana",     balance: solLamports / LAMPORTS_PER_SOL, decimals: 9, logoColor: "#9945FF" },
            { symbol: "USDC", name: "USD Coin",   balance: usdcBalance,                    decimals: 6, logoColor: "#2775CA" },
            { symbol: "USDT", name: "Tether USD", balance: usdtBalance,                    decimals: 6, logoColor: "#26A17B" },
        ],
    });
}
