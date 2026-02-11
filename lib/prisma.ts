import { PrismaClient } from "../lib/generated/prisma/client"
/* import { PrismaMariaDb } from "@prisma/adapter-mariadb"; */
import { PrismaBetterSqlite3 } from "@prisma/adapter-better-sqlite3";


const globalForPrisma = globalThis as unknown as {
    prisma: PrismaClient | undefined
} 

/* const adapter = new PrismaMariaDb({
    host: process.env.DB_HOST,
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    database: process.env.DB_NAME,
    connectionLimit: 5,
}); */

const connectionString = `${process.env.DATABASE_URL}`

const adapter = new PrismaBetterSqlite3({ url: connectionString })

export const prisma = globalForPrisma.prisma ?? new PrismaClient({ adapter })

if (process.env.NODE_ENV !== "production") globalForPrisma.prisma = prisma