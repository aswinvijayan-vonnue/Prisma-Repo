import "dotenv/config";
import { Pool } from "pg";
import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "../generated/prisma/client";

const connectionString = process.env.DATABASE_URL;
const pool = new Pool({ connectionString });
const adapter = new PrismaPg(pool);
const prisma = new PrismaClient({ adapter });
async function main() {
  await prisma.users.createMany({
    data: [
      { name: "amal", email: "amal@gmail.com" },
      { name: "Priya", email: "priya@gmail.com" },
    ],
  });
  await prisma.tickets.createMany({
    data: [
      {
        title: "Server not responding",
        description: "server not responding,loading infinitely",
        priority: "High",
        status: "Pending",
      },
      {
        title: "System failure ",
        description: "Continously system fails  ",
        priority: "High",
        status: "Pending",
      },
      {
        title: "Display issue ",
        description: "Continous blinking of display",
        priority: "Medium",
        status: "Completed",
      },
    ],
  });
}

main()
  .then(async () => {
    await prisma.$disconnect();
    await pool.end();
  })
  .catch(async (e) => {
    console.error(e);
    await prisma.$disconnect();
    await pool.end();
    process.exit(1);
  });
