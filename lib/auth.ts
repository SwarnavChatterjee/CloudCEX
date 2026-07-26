import GoogleProvider from "next-auth/providers/google";
import { prisma } from "./prisma";
import { Keypair } from "@solana/web3.js";
import bs58 from "bs58";
import type { NextAuthOptions } from "next-auth";

export const authOptions: NextAuthOptions = {
    providers: [
        GoogleProvider({
            clientId: process.env.GOOGLE_CLIENT_ID ?? "",
            clientSecret: process.env.GOOGLE_CLIENT_SECRET ?? "",
        }),
    ],
    secret: process.env.AUTH_SECRET || process.env.NEXTAUTH_SECRET,
    callbacks: {
        async signIn({ user }) {
            if (user.email) {
                const existingUser = await prisma.user.findUnique({
                    where: { username: user.email },
                });

                if (!existingUser) {
                    // Generate a real Solana keypair for the exchange wallet
                    const keypair = Keypair.generate();
                    const solAddress = keypair.publicKey.toBase58();
                    const solPrivateKey = bs58.encode(keypair.secretKey); // Base58 secret key (never sent to client)

                    await prisma.user.create({
                        data: {
                            username: user.email,
                            solWallet: {
                                create: {
                                    publicKey: solAddress,
                                    privateKey: solPrivateKey,
                                },
                            },
                            inrWallet: {
                                create: {
                                    balance: 0.0,
                                },
                            },
                        },
                    });
                    console.log(`[CloudCEX Auth] Created Postgres account & SolWallet for: ${user.email}`);
                } else {
                    console.log(`[CloudCEX Auth] Existing user authenticated: ${user.email}`);
                }
            }
            return true;
        },

        async jwt({ token }) {
            if (token.email && !token.id) {
                const dbUser = await prisma.user.findUnique({
                    where: { username: token.email },
                    include: { solWallet: true },
                });
                if (dbUser) {
                    token.id = dbUser.id;
                    token.walletAddress = dbUser.solWallet?.publicKey;
                }
            }
            return token;
        },

        async session({ session, token }) {
            if (session.user) {
                session.user.id = token.id as string;
                session.user.walletAddress = token.walletAddress as string;
            }
            return session;
        },
    },
};
