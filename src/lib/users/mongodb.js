import "server-only";
import { ObjectId } from "mongodb";
import { getMongoDb } from "@/lib/mongodb";
import { isGoogleIdentity } from "@/lib/firebase/identity";

let userIndexesPromise;
const allowedRoles = new Set(["user", "editor", "admin"]);
// sessionVersion is incremented whenever a user's authorization state changes
// (role assignment/revocation, deactivation). Bumping it invalidates all cached
// admin sessions for that user, enabling near-instant force revocation without
// waiting for Firebase's own revocation propagation.
const SESSION_VERSION_FIELD = "sessionVersion";

async function getUsersCollection() {
  const collection = (await getMongoDb()).collection("users");

  if (!userIndexesPromise) {
    userIndexesPromise = collection
      .createIndexes([
        {
          key: { firebaseUid: 1 },
          name: "unique_user_firebase_uid",
          unique: true,
        },
        {
          key: { emailNormalized: 1 },
          name: "unique_user_email",
          unique: true,
        },
        {
          key: { role: 1 },
          name: "users_by_role",
        },
        {
          key: { lastLoginAt: -1, createdAt: -1 },
          name: "users_by_recent_login",
        },
        {
          // Cursor pagination sorts on (lastLoginAt, _id) and seeks with the
          // same tuple, so the index has to match that ordering exactly.
          key: { lastLoginAt: -1, _id: -1 },
          name: "users_by_login_cursor",
        },
      ])
      .catch((error) => {
        userIndexesPromise = null;
        throw error;
      });
  }

  await userIndexesPromise;
  return collection;
}

function getPhotoUrl(value) {
  if (typeof value !== "string" || value.length > 2048) return null;

  try {
    const url = new URL(value);
    if (url.protocol === "https:" && !url.username && !url.password) {
      return url.toString();
    }
  } catch {
    return null;
  }

  return null;
}

function toUserProfile(user) {
  if (!user) return null;
  return {
    uid: user.firebaseUid,
    email: user.email,
    name: user.name,
    photoUrl: user.photoUrl ?? null,
    emailVerified: user.emailVerified === true,
    provider: user.provider,
    role: allowedRoles.has(user.role) ? user.role : "user",
    sessionVersion: Number.isFinite(user[SESSION_VERSION_FIELD])
      ? user[SESSION_VERSION_FIELD]
      : 0,
    createdAt: user.createdAt ?? null,
    lastLoginAt: user.lastLoginAt ?? null,
    roleAssignedAt: user.roleAssignedAt ?? null,
  };
}

export async function getUserByFirebaseUid(firebaseUid) {
  if (typeof firebaseUid !== "string" || !firebaseUid) return null;
  const user = await (await getUsersCollection()).findOne({ firebaseUid });
  return toUserProfile(user);
}

export async function registerGoogleUser(identity, { legacyAdmin = false } = {}) {
  if (!isGoogleIdentity(identity)) {
    throw new Error("A verified Google identity is required.");
  }

  const firebaseUid = identity.uid;
  const email = identity.email.trim();
  const emailNormalized = email.toLowerCase();

  if (!firebaseUid || !email || email.length > 320) {
    throw new Error("The verified Google profile is incomplete.");
  }

  const now = new Date();
  const collection = await getUsersCollection();
  const set = {
    email,
    emailNormalized,
    name:
      typeof identity.name === "string" && identity.name.trim()
        ? identity.name.trim().slice(0, 120)
        : email,
    photoUrl: getPhotoUrl(identity.picture),
    emailVerified: true,
    provider: "google.com",
    updatedAt: now,
    lastLoginAt: now,
  };
  await collection.updateOne(
    { firebaseUid },
    {
      $set: set,
      $setOnInsert: {
        firebaseUid,
        role: "user",
        createdAt: now,
        [SESSION_VERSION_FIELD]: 0,
      },
    },
    { upsert: true },
  );

  if (legacyAdmin) {
    await collection.updateOne(
      { firebaseUid, role: "user", roleAssignedAt: { $exists: false } },
      { $set: { role: "admin", updatedAt: now } },
    );
  }

  return toUserProfile(await collection.findOne({ firebaseUid }));
}

export async function listUsers(limit = 50, cursor = null) {
  const collection = await getUsersCollection();
  const query = {};

  const parsedCursor = decodeUserCursor(cursor);
  if (parsedCursor) {
    // Keyset pagination on the exact tuple we sort by — (lastLoginAt, _id) —
    // so rows never duplicate or disappear while people sign in between pages.
    query.$or = parsedCursor.lastLoginAt
      ? [
          { lastLoginAt: { $lt: parsedCursor.lastLoginAt } },
          {
            lastLoginAt: parsedCursor.lastLoginAt,
            _id: { $lt: parsedCursor.id },
          },
        ]
      : [
          // Rows that never signed in (null lastLoginAt) sort first, followed
          // by every dated row.
          { lastLoginAt: null, _id: { $lt: parsedCursor.id } },
          { lastLoginAt: { $type: "date" } },
        ];
  }

  const records = await collection
    .find(query, {
      projection: {
        firebaseUid: 1,
        email: 1,
        name: 1,
        photoUrl: 1,
        emailVerified: 1,
        provider: 1,
        role: 1,
        sessionVersion: 1,
        createdAt: 1,
        lastLoginAt: 1,
      },
    })
    .sort({ lastLoginAt: -1, _id: -1 })
    .limit(limit + 1)
    .toArray();

  const users = records.slice(0, limit);
  const hasMore = records.length > limit;
  let nextCursor = null;

  if (hasMore) {
    const last = users[users.length - 1];
    nextCursor = encodeUserCursor({
      lastLoginAt: last.lastLoginAt ?? null,
      id: last._id,
    });
  }

  return {
    users: users.map(toUserProfile),
    hasMore,
    nextCursor,
  };
}

function encodeUserCursor({ lastLoginAt, id }) {
  return Buffer.from(
    JSON.stringify({
      lastLoginAt: lastLoginAt ? new Date(lastLoginAt).toISOString() : null,
      id: id.toString(),
    }),
  ).toString("base64url");
}

function decodeUserCursor(cursor) {
  if (typeof cursor !== "string" || !cursor) return null;

  try {
    const parsed = JSON.parse(Buffer.from(cursor, "base64url").toString("utf-8"));
    if (typeof parsed?.id !== "string" || !ObjectId.isValid(parsed.id)) return null;
    const lastLoginAt = parsed.lastLoginAt ? new Date(parsed.lastLoginAt) : null;
    if (lastLoginAt && Number.isNaN(lastLoginAt.getTime())) return null;
    return { lastLoginAt, id: new ObjectId(parsed.id) };
  } catch {
    // Invalid or tampered cursor: fall back to the first page.
    return null;
  }
}

export async function assignUserRole(firebaseUid, role) {
  if (!allowedRoles.has(role)) {
    return { error: "Choose a valid user role.", status: 400 };
  }

  const collection = await getUsersCollection();
  const currentUser = await collection.findOne({ firebaseUid });
  if (!currentUser) return { error: "User was not found.", status: 404 };

  if (currentUser.role === "admin" && role !== "admin") {
    const adminCount = await collection.countDocuments({ role: "admin" });
    if (adminCount <= 1) {
      return {
        error: "At least one administrator must remain on the account.",
        status: 409,
      };
    }
  }

  await collection.updateOne(
    { firebaseUid },
    {
      $set: {
        role,
        roleAssignedAt: new Date(),
        updatedAt: new Date(),
      },
    },
  );

  return {
    user: toUserProfile(await collection.findOne({ firebaseUid })),
  };
}

export async function bumpSessionVersion(firebaseUid) {
  if (typeof firebaseUid !== "string" || !firebaseUid) return null;
  const result = await (await getUsersCollection()).updateOne(
    { firebaseUid },
    { $inc: { [SESSION_VERSION_FIELD]: 1 } },
  );
  return result.modifiedCount > 0;
}
