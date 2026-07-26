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
            authorization: {
                params: {
                    prompt: "select_account",
                    access_type: "offline",
                    response_type: "code",
                },
            },
        }),
    ],
    secret: process.env.AUTH_SECRET || process.env.NEXTAUTH_SECRET,
    callbacks: {
        async signIn({ user }) {
            if (!user?.email) return true;
            try {
                const existingUser = await prisma.user.findUnique({
                    where: { username: user.email },
                    include: { solWallet: true },
                });

                if (!existingUser) {
                    // Generate a real Solana keypair for the exchange wallet
                    const keypair = Keypair.generate();
                    const solAddress = keypair.publicKey.toBase58();
                    const solPrivateKey = bs58.encode(keypair.secretKey);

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
                } else if (!existingUser.solWallet) {
                    // Create wallet for existing user if missing
                    const keypair = Keypair.generate();
                    const solAddress = keypair.publicKey.toBase58();
                    const solPrivateKey = bs58.encode(keypair.secretKey);
                    await prisma.solWallet.create({
                        data: {
                            userId: existingUser.id,
                            publicKey: solAddress,
                            privateKey: solPrivateKey,
                        },
                    });
                    console.log(`[CloudCEX Auth] Provisioned missing SolWallet for existing user: ${user.email}`);
                }
            } catch (error) {
                console.error("[CloudCEX Auth Error] Error provisioning user:", error);
            }
            return true;
        },

        async jwt({ token, user }) {
            const emailToLookup = user?.email || token.email;
            if (emailToLookup) {
                try {
                    let dbUser = await prisma.user.findUnique({
                        where: { username: emailToLookup },
                        include: { solWallet: true },
                    });

                    if (dbUser && !dbUser.solWallet) {
                        const keypair = Keypair.generate();
                        const solAddress = keypair.publicKey.toBase58();
                        const solPrivateKey = bs58.encode(keypair.secretKey);
                        await prisma.solWallet.create({
                            data: {
                                userId: dbUser.id,
                                publicKey: solAddress,
                                privateKey: solPrivateKey,
                            },
                        });
                        dbUser = await prisma.user.findUnique({
                            where: { username: emailToLookup },
                            include: { solWallet: true },
                        });
                    }

                    if (dbUser) {
                        token.id = dbUser.id;
                        token.walletAddress = dbUser.solWallet?.publicKey;
                    }
                } catch (err) {
                    console.error("[CloudCEX JWT Error]", err);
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
