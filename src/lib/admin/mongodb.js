import "server-only";
import { MongoServerError } from "mongodb";
import { metric } from "@vercel/functions";
import { getMongoDb } from "@/lib/mongodb";

let adminIndexesPromise;

function normalizeEmail(email) {
  return typeof email === "string" ? email.trim().toLowerCase() : "";
}

async function getAdminsCollection() {
  const collection = (await getMongoDb()).collection("admins");

  if (!adminIndexesPromise) {
    adminIndexesPromise = collection
      .createIndexes([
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
      ])
      .then(() => {
        // Indexes created successfully; subsequent calls will be a no-op
        metric("admin.indexes.created", 1, { outcome: "success" });
        return undefined;
      })
      .catch((error) => {
        // If a MongoServerError with code 85 (Index creation conflict) or similar,
        // the index may already exist – that's idempotent and OK.
        if (error && typeof error === "object" && "code" in error) {
          const code = error.code;
          // Code 85 is MongoDB's idx_err – often means the index already exists
          if (code === 85) {
            metric("admin.indexes.already_exists", 1, { outcome: "success" });
            return;
          }
        }
        // If there are duplicate values in the collection, log and continue
        // without strict unique enforcement for now.
        metric("admin.indexes.error", 1, { outcome: "error" });
        console.warn(
          "Failed to create admin MongoDB indexes, continuing without unique constraints:",
          error
        );
        // Reset so future attempts can be made, but we'll operate without strict uniqueness
        adminIndexesPromise = null;
      });
  }

  // Wait for the index creation promise; if it resolved to undefined, that's fine.
  // If it threw, we reset and continue without unique constraints.
  try {
    await adminIndexesPromise;
  } catch (error) {
    // If adminIndexesPromise was set to null due to a prior catch, we continue without unique indexes
    adminIndexesPromise = null;
    throw error;
  }

  return collection;
}

export async function bindAdminIdentity(identity) {
  const email = normalizeEmail(identity.email);
  if (!email || typeof identity.uid !== "string" || !identity.uid) {
    return false;
  }

  const startedAt = performance.now();
  try {
    const admins = await getAdminsCollection();
    const result = await admins.updateOne(
      {
        email,
        role: "admin",
        active: true,
        $or: [
          { firebaseUid: { $exists: false } },
          { firebaseUid: null },
          { firebaseUid: identity.uid },
        ],
      },
      {
        $set: {
          firebaseUid: identity.uid,
          displayName:
            typeof identity.name === "string" ? identity.name.slice(0, 120) : "",
          lastLoginAt: new Date(),
        },
      },
    );

    const outcome = result.matchedCount === 1 ? "success" : "denied";
    metric("admin.auth.mongo_operations", 1, {
      operation: "bind",
      outcome,
    });
    return result.matchedCount === 1;
  } catch (error) {
    metric("admin.auth.mongo_operations", 1, {
      operation: "bind",
      outcome: "error",
    });
    throw error;
  } finally {
    metric(
      "admin.auth.mongo_operation_duration_ms",
      performance.now() - startedAt,
      { operation: "bind" },
    );
  }
}

export async function isActiveAdminIdentity(identity) {
  const email = normalizeEmail(identity.email);
  if (!email || typeof identity.uid !== "string" || !identity.uid) {
    return false;
  }

  const startedAt = performance.now();
  try {
    const admins = await getAdminsCollection();
    const admin = await admins.findOne(
      {
        email,
        firebaseUid: identity.uid,
        role: "admin",
        active: true,
      },
      { projection: { _id: 1 } },
    );

    const outcome = admin ? "success" : "denied";
    metric("admin.auth.mongo_operations", 1, {
      operation: "lookup",
      outcome,
    });
    return Boolean(admin);
  } catch (error) {
    metric("admin.auth.mongo_operations", 1, {
      operation: "lookup",
      outcome: "error",
    });
    throw error;
  } finally {
    metric(
      "admin.auth.mongo_operation_duration_ms",
      performance.now() - startedAt,
      { operation: "lookup" },
    );
  }
}
