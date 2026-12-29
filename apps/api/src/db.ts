import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "./generated/prisma/client.ts";

const connectionString = process.env.DATABASE_URL;
if (!connectionString) {
  throw new Error("DATABASE_URL is not set. Run `npm run dev` from the project root, or set it yourself.");
}

export const prisma = new PrismaClient({ adapter: new PrismaPg({ connectionString }) });
