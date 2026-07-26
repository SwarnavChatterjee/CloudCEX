import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import {
    Connection,
    PublicKey,
    Keypair,
    LAMPORTS_PER_SOL,
} from "@solana/web3.js";
import { getAssociatedTokenAddress } from "@solana/spl-token";
import bs58 from "bs58";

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
    try {
        // 1. Verify authenticated user session
        const session = await getServerSession(authOptions);
        if (!session?.user?.email) {
            return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
        }

        // Resolve wallet address from session or fallback to PostgreSQL query
        let walletAddress = session.user.walletAddress;

        if (!walletAddress) {
            const dbUser = await prisma.user.findUnique({
                where: { username: session.user.email },
                include: { solWallet: true },
            });

            if (dbUser && !dbUser.solWallet) {
                // Generate keypair on-the-fly
                const keypair = Keypair.generate();
                const solAddress = keypair.publicKey.toBase58();
                const solPrivateKey = bs58.encode(keypair.secretKey);
                const createdWallet = await prisma.solWallet.create({
                    data: {
                        userId: dbUser.id,
                        publicKey: solAddress,
                        privateKey: solPrivateKey,
                    },
                });
                walletAddress = createdWallet.publicKey;
            } else if (dbUser?.solWallet) {
                walletAddress = dbUser.solWallet.publicKey;
            }
        }

        if (!walletAddress) {
            return NextResponse.json({
                walletAddress: "",
                tokens: [
                    { symbol: "SOL",  name: "Solana",     balance: 0, decimals: 9, logoColor: "#9945FF" },
                    { symbol: "USDC", name: "USD Coin",   balance: 0, decimals: 6, logoColor: "#2775CA" },
                    { symbol: "USDT", name: "Tether USD", balance: 0, decimals: 6, logoColor: "#26A17B" },
                ],
            });
        }

        // 2. Query real on-chain balances from Solana RPC
        const ownerPubkey = new PublicKey(walletAddress);
        const rpcUrl = process.env.SOLANA_RPC_URL ?? "https://api.mainnet-beta.solana.com";
        const connection = new Connection(rpcUrl, "confirmed");

        let solLamports = 0;
        let usdcBalance = 0;
        let usdtBalance = 0;

        try {
            [solLamports, usdcBalance, usdtBalance] = await Promise.all([
                connection.getBalance(ownerPubkey),
                getAtaBalance(connection, MINTS.USDC, ownerPubkey),
                getAtaBalance(connection, MINTS.USDT, ownerPubkey),
            ]);
        } catch (rpcError) {
            console.error("[Solana RPC Balance Fetch Error]", rpcError);
        }

        return NextResponse.json({
            walletAddress,
            tokens: [
                { symbol: "SOL",  name: "Solana",     balance: solLamports / LAMPORTS_PER_SOL, decimals: 9, logoColor: "#9945FF" },
                { symbol: "USDC", name: "USD Coin",   balance: usdcBalance,                    decimals: 6, logoColor: "#2775CA" },
                { symbol: "USDT", name: "Tether USD", balance: usdtBalance,                    decimals: 6, logoColor: "#26A17B" },
            ],
        });
    } catch (error: any) {
        console.error("[Wallet Tokens API Error]", error);
        return NextResponse.json(
            {
                walletAddress: "",
                tokens: [
                    { symbol: "SOL",  name: "Solana",     balance: 0, decimals: 9, logoColor: "#9945FF" },
                    { symbol: "USDC", name: "USD Coin",   balance: 0, decimals: 6, logoColor: "#2775CA" },
                    { symbol: "USDT", name: "Tether USD", balance: 0, decimals: 6, logoColor: "#26A17B" },
                ],
            },
            { status: 200 }
        );
    }
}
