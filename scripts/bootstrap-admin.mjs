import { existsSync } from "node:fs";
import { MongoClient } from "mongodb";
import { loadEnvFile } from "node:process";

const envFile = [".env.local", ".env"].find((file) => existsSync(file));
if (envFile) loadEnvFile(envFile);

const emailInput = process.argv[2];
const email = typeof emailInput === "string" ? emailInput.trim().toLowerCase() : "";

if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
  throw new Error("Provide a valid administrator email address.");
}

const uri = process.env.MONGODB_URI;
const databaseName = process.env.MONGODB_DATABASE_NAME || process.env.MONGODB_DB;

if (!uri || !databaseName) {
  throw new Error(
    "MONGODB_URI and MONGODB_DATABASE_NAME must be set in .env.local or .env.",
  );
}

const client = new MongoClient(uri, { serverSelectionTimeoutMS: 5000 });

try {
  await client.connect();
  const admins = client.db(databaseName).collection("admins");

  await admins.createIndexes([
    {
      key: { email: 1 },
      name: "unique_admin_email",
      unique: true,
    },
    {
      key: { firebaseUid: 1 },
      name: "unique_admin_firebase_uid",
      unique: true,
      partialFilterExpression: { firebaseUid: { $type: "string" } },
    },
  ]);

  const result = await admins.updateOne(
    { email },
    {
      $setOnInsert: {
        email,
        role: "admin",
        active: true,
        createdAt: new Date(),
      },
    },
    { upsert: true },
  );

  console.log(
    result.upsertedCount === 1
      ? "Administrator provisioned. Google sign-in can now bind this email to its Firebase account."
      : "Administrator record already exists; no changes were made.",
  );
} finally {
  await client.close();
}
