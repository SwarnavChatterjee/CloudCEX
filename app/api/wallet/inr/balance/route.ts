import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

// ── GET /api/wallet/inr/balance ──────────────────────────────────────────────
export async function GET() {
  const session = await getServerSession(authOptions);
  if (!session?.user?.email) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const user = await prisma.user.findUnique({
    where: { username: session.user.email },
    include: { inrWallet: true },
  });

  if (!user || !user.inrWallet) {
    return NextResponse.json({ balance: 0.0 });
  }

  return NextResponse.json({ balance: user.inrWallet.balance });
}
