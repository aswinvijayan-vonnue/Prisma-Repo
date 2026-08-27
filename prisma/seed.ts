import "dotenv/config";
import { Pool } from "pg";
import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "../generated/prisma/client";
import { PRIORITY, STATUS, ROLE } from "../generated/prisma/client";

const connectionString = process.env.DATABASE_URL;
const pool = new Pool({ connectionString });
const adapter = new PrismaPg(pool);
const prisma = new PrismaClient({ adapter });
async function main() {
  await prisma.users.createMany({
    data: [
      {
        name: "amal",
        passwordHash: "password123",
        email: "amal@gmail.com",
        role: ROLE.CUSTOMER,
      },
      {
        name: "Priya",
        passwordHash: "password123",
        email: "priya@gmail.com",
        role: ROLE.AGENT,
      },
      {
        email: "selna234@gmail.com",
        passwordHash:
          "$2b$10$eh/Ce1MA7eJtghiwhsqlyut8e6giDSymRhz61WEl3F.n/QVivcjWm",
        name: "Selna",
        role: ROLE.ADMIN,
      },
      {
        email: "minu234@gmail.com",
        passwordHash:
          "$2b$10$GkKfu/nH7aEwscPPsIyT4uFIrUwxOl.uaTc0dz.Tkyl1YzkQ/F5my",
        name: "Minnu",
        role: ROLE.CUSTOMER,
      },
      {
        email: "agent@gmail.com",
        passwordHash:
          "$2b$10$dN9XhUGlwEZ03RIjws1cTu.9XV1NVtW4TaIkEPmxOBKHkRL5Kg8FK",
        name: "Agent",
        role: ROLE.AGENT,
      },
    ],
  });
  await prisma.tickets.createMany({
    data: [
      {
        title: "Server not responding",
        description: "server not responding,loading infinitely",
        priority: PRIORITY.LOW,
        status: STATUS.PENDING,
        raised_by: 2,
      },
      {
        title: "System failure ",
        description: "Continously system fails  ",
        priority: PRIORITY.MEDIUM,
        status: STATUS.PENDING,
        raised_by: 4,
      },
      {
        title: "Display issue ",
        description: "Continous blinking of display",
        priority: PRIORITY.HIGH,
        status: STATUS.COMPLETED,
        raised_by: 2,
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
