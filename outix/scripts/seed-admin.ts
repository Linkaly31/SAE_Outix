import "dotenv/config";
import { randomUUID } from "node:crypto";
import { hashPassword } from "better-auth/crypto";

import { db } from "../src/db";
import { user, account } from "../src/db/schema";

async function main() {
  const username = process.env.SEED_ADMIN_USERNAME?.trim().toLowerCase();
  const email = process.env.SEED_ADMIN_EMAIL?.trim().toLowerCase();
  const password = process.env.SEED_ADMIN_PASSWORD;

  if (!username || !email || !password) {
    throw new Error("SEED_ADMIN_USERNAME, SEED_ADMIN_EMAIL and SEED_ADMIN_PASSWORD must be set");
  }

  const id = randomUUID();

  await db.transaction(async (tx) => {
    await tx.insert(user).values({
      id,
      firstName: "Théo",
      lastName: "Goujon",
      name: "Théo Goujon",
      username,
      displayUsername: username,
      email,
      emailVerified: true,
      role: "admin",
    });

    // Better Auth stores credentials in the account table
    await tx.insert(account).values({
      id: randomUUID(),
      accountId: id,
      providerId: "credential",
      userId: id,
      password: await hashPassword(password),
    });
  });

  console.log(`Admin "${username}" created`);
  process.exit(0);
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});