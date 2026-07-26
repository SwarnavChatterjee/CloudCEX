import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

// ── POST /api/wallet/inr/withdraw ────────────────────────────────────────────
export async function POST(request: Request) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user?.email) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { amount, upiId } = await request.json();
    const numericAmount = parseFloat(amount);

    if (isNaN(numericAmount) || numericAmount <= 0) {
      return NextResponse.json({ error: "Invalid withdrawal amount" }, { status: 400 });
    }

    if (!upiId || typeof upiId !== "string" || !upiId.includes("@")) {
      return NextResponse.json({ error: "Invalid UPI VPA ID (e.g. user@upi)" }, { status: 400 });
    }

    const user = await prisma.user.findUnique({
      where: { username: session.user.email },
      include: { inrWallet: true },
    });

    if (!user || !user.inrWallet) {
      return NextResponse.json({ error: "Wallet not found" }, { status: 404 });
    }

    if (user.inrWallet.balance < numericAmount) {
      return NextResponse.json(
        { error: `Insufficient INR balance. Current balance: ₹${user.inrWallet.balance.toLocaleString("en-IN")}` },
        { status: 400 }
      );
    }

    // Deduct balance from INRWallet
    const updatedWallet = await prisma.iNRWallet.update({
      where: { userId: user.id },
      data: { balance: { decrement: numericAmount } },
    });

    console.log(`[CloudCEX Withdraw] Processed ₹${numericAmount} withdrawal for ${session.user.email} to UPI ID: ${upiId}. New Balance: ₹${updatedWallet.balance}`);

    return NextResponse.json({
      success: true,
      newBalance: updatedWallet.balance,
      message: `Withdrawal request of ₹${numericAmount.toLocaleString("en-IN")} submitted to ${upiId}`,
    });
  } catch (error: any) {
    console.error("[INR Withdraw Error]", error);
    return NextResponse.json(
      { error: error.message || "Internal server error" },
      { status: 500 }
    );
  }
}
