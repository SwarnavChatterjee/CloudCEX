import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

// ── POST /api/wallet/inr/deposit ─────────────────────────────────────────────
export async function POST(request: Request) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user?.email) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { amount } = await request.json();
    const numericAmount = parseFloat(amount);

    if (isNaN(numericAmount) || numericAmount <= 0) {
      return NextResponse.json({ error: "Invalid deposit amount" }, { status: 400 });
    }

    const user = await prisma.user.findUnique({
      where: { username: session.user.email },
      include: { inrWallet: true },
    });

    if (!user) {
      return NextResponse.json({ error: "User not found" }, { status: 404 });
    }

    // Upsert or update INRWallet balance
    const updatedWallet = await prisma.iNRWallet.upsert({
      where: { userId: user.id },
      update: { balance: { increment: numericAmount } },
      create: { userId: user.id, balance: numericAmount },
    });

    console.log(`[CloudCEX Deposit] Credited ₹${numericAmount} to ${session.user.email}. New Balance: ₹${updatedWallet.balance}`);

    return NextResponse.json({
      success: true,
      newBalance: updatedWallet.balance,
      message: `Successfully deposited ₹${numericAmount.toLocaleString("en-IN")}`,
    });
  } catch (error: any) {
    console.error("[INR Deposit Error]", error);
    return NextResponse.json(
      { error: error.message || "Internal server error" },
      { status: 500 }
    );
  }
}
