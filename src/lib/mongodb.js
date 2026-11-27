import "server-only";
import { MongoClient } from "mongodb";

const globalForMongo = globalThis;

export function getMongoDatabaseName() {
  return process.env.MONGODB_DATABASE_NAME || process.env.MONGODB_DB;
}

export function hasMongoConfiguration() {
  return Boolean(process.env.MONGODB_URI && getMongoDatabaseName());
}

export async function getMongoDb() {
  const uri = process.env.MONGODB_URI;
  const databaseName = getMongoDatabaseName();

  if (!uri || !databaseName) {
    throw new Error(
      "MONGODB_URI and MONGODB_DATABASE_NAME must be configured.",
    );
  }

  if (!globalForMongo.panelPrMongoClientPromise) {
    const client = new MongoClient(uri, { serverSelectionTimeoutMS: 5000 });
    globalForMongo.panelPrMongoClientPromise = client.connect().catch((error) => {
      delete globalForMongo.panelPrMongoClientPromise;
      throw error;
    });
  }

  const client = await globalForMongo.panelPrMongoClientPromise;
  return client.db(databaseName);
}
