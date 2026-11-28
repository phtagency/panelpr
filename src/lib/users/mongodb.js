import "server-only";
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
    [SESSION_VERSION_FIELD]: 0,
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

  if (cursor) {
    try {
      const { lastLoginAt, firebaseUid } = JSON.parse(
        Buffer.from(cursor, "base64url").toString("utf-8"),
      );
      // Cursor-based pagination: find rows strictly after the cursor point
      // using the (lastLoginAt, firebaseUid) sort tuple. This avoids
      // skip-based pagination which can duplicate or skip rows when users
      // sign in between pages.
      query.$or = [
        { lastLoginAt: { $lt: new Date(lastLoginAt) } },
        {
          lastLoginAt: new Date(lastLoginAt),
          firebaseUid: { $lt: firebaseUid },
        },
      ];
    } catch {
      // Invalid cursor: start from the beginning.
    }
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
        createdAt: 1,
        lastLoginAt: 1,
      },
    })
    .sort({ lastLoginAt: -1, _id: -1 })
    .limit(limit + 1)
    .toArray();

  const users = records.slice(0, limit);
  let nextCursor = null;
  if (records.length > limit) {
    const last = users[users.length - 1];
    nextCursor = Buffer.from(
      JSON.stringify({
        lastLoginAt: last.lastLoginAt,
        firebaseUid: last.uid,
      }),
    ).toString("base64url");
  }

  return {
    users: users.map(toUserProfile),
    hasMore: records.length > limit,
    nextCursor,
  };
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

export async function getUserSessionVersion(firebaseUid) {
  if (typeof firebaseUid !== "string" || !firebaseUid) return null;
  const user = await (await getUsersCollection()).findOne(
    { firebaseUid },
    { projection: { [SESSION_VERSION_FIELD]: 1 } },
  );
  return user?.[SESSION_VERSION_FIELD] ?? null;
}

export async function bumpSessionVersion(firebaseUid) {
  if (typeof firebaseUid !== "string" || !firebaseUid) return null;
  const result = await (await getUsersCollection()).updateOne(
    { firebaseUid },
    { $inc: { [SESSION_VERSION_FIELD]: 1 } },
  );
  return result.modifiedCount > 0;
}
