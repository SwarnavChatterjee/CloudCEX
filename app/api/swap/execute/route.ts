import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import {
  Connection,
  Keypair,
  VersionedTransaction,
} from "@solana/web3.js";
import bs58 from "bs58";

// ── POST /api/swap/execute ───────────────────────────────────────────────────
export async function POST(request: Request) {
  try {
    // 1. Verify user session
    const session = await getServerSession(authOptions);
    if (!session?.user?.email) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await request.json();
    const { quoteResponse } = body;

    if (!quoteResponse) {
      return NextResponse.json(
        { error: "Missing quoteResponse payload" },
        { status: 400 }
      );
    }

    // 2. Fetch user's SolWallet private key from PostgreSQL
    const dbUser = await prisma.user.findUnique({
      where: { username: session.user.email },
      include: { solWallet: true },
    });

    if (!dbUser || !dbUser.solWallet?.privateKey) {
      return NextResponse.json(
        { error: "Solana wallet not provisioned for user" },
        { status: 404 }
      );
    }

    // Restore Keypair from stored base58 secret key
    const secretKeyBytes = bs58.decode(dbUser.solWallet.privateKey);
    const userKeypair = Keypair.fromSecretKey(secretKeyBytes);

    // 3. Request Swap Transaction from Jupiter Swap API
    const jupiterSwapUrl = "https://api.jup.ag/swap/v1/swap";
    const jupiterRes = await fetch(jupiterSwapUrl, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        quoteResponse,
        userPublicKey: userKeypair.publicKey.toBase58(),
        wrapAndUnwrapSol: true,
      }),
    });

    if (!jupiterRes.ok) {
      const errText = await jupiterRes.text();
      console.error("[Jupiter Swap Error]", errText);
      return NextResponse.json(
        { error: "Failed to generate swap transaction from Jupiter", details: errText },
        { status: jupiterRes.status }
      );
    }

    const { swapTransaction } = await jupiterRes.json();

    // 4. Deserialize, sign transaction server-side
    const transactionBuf = Buffer.from(swapTransaction, "base64");
    const transaction = VersionedTransaction.deserialize(transactionBuf);
    transaction.sign([userKeypair]);

    // 5. Broadcast signed transaction to Solana Network
    const rpcUrl = process.env.SOLANA_RPC_URL ?? "https://api.mainnet-beta.solana.com";
    const connection = new Connection(rpcUrl, "confirmed");

    const rawTransaction = transaction.serialize();
    const txid = await connection.sendRawTransaction(rawTransaction, {
      skipPreflight: true,
      maxRetries: 2,
    });

    console.log(`[CloudCEX Jupiter Swap] Transaction submitted successfully: ${txid}`);

    return NextResponse.json({
      success: true,
      txid,
      explorerUrl: `https://solscan.io/tx/${txid}`,
    });
  } catch (error: any) {
    console.error("[Swap Execute Exception]", error);
    return NextResponse.json(
      { error: error.message || "Internal server error" },
      { status: 500 }
    );
  }
}
