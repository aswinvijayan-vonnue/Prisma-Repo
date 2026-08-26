# Prisma Setup and database commands

Adding Prisma ORM to an existing TypeScript project

## Prerequisites

### 1. Setup Prisma ORM

```bash
npm install prisma @types/node @types/pg --save-dev
npm install @prisma/client @prisma/adapter-pg pg dotenv
```

### 2. Initialize Prisma ORM

```bash
npx prisma init --datasource-provider postgresql --output ../generated/prisma
```

Inside generated prisma/schema.prisma

```
datasource db {
  provider = "postgresql"
  schemas=[schema_name]
}
```

at the end of each model

```
@@schema (schema_name)
```

### 3.Connect Database

```.env
DATABASE_URL="postgresql://user:password@localhost:5432/mydb?schema=public"
```

### 4. Introspect existing database

To pull the existing database schema

```bash
npx prisma db pull
```

### 5. Base Line Database

```bash
mkdir -p prisma/migrations/0_init
```

```bash
npx prisma migrate diff --from-empty --to-schema prisma/schema.prisma --script > prisma/migrations/0_init/migration.sql
```

```bash
npx prisma migrate resolve --applied 0_init
```

### 6.Generate Prisma ORM types

```bash
npx prisma generate
```

### 7.Instantiate prisma client

lib/prisma.ts

```ts
import "dotenv/config";
import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "../generated/prisma/client";

const connectionString = `${process.env.DATABASE_URL}`;

const adapter = new PrismaPg({ connectionString });
const prisma = new PrismaClient({ adapter });

export { prisma };
```
