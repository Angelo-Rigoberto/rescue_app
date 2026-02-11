import { prisma } from "@/lib/prisma";
import NextAuth, { AuthOptions } from "next-auth";
import Credentials from "next-auth/providers/credentials";

const authOptions: AuthOptions = {
    providers: [
        Credentials({
            name: "Credentials",
            credentials: {
                email: { label: "Email", type: "email" },
                password: { label: "Password", type: "password" }
            },
            async authorize(credentials) {
                console.log("Credentials: ", credentials);
                if(!credentials) return null;

                const user = await prisma.user.findUnique({
                    where: { email: credentials.email }
                });

                if(!user) return null;

                if(user.password !== credentials.password) return null;

                return {
                    id: user.id.toString(),
                    name: user.name,
                    email: user.email
                }
            },
        })
    ],
    session: {
        strategy: "jwt"
    },
    secret: process.env.NEXTAUTH_SECRET,
};

const handler = NextAuth(authOptions);

export { handler as GET, handler as POST}