import "server-only";
import { getMongoDb } from "@/lib/mongodb";
import { isGoogleIdentity } from "@/lib/firebase/admin";

let userIndexesPromise;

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

export async function registerGoogleUser(identity) {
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
  await collection.updateOne(
    { firebaseUid },
    {
      $set: {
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
      },
      $setOnInsert: {
        firebaseUid,
        role: "user",
        createdAt: now,
      },
    },
    { upsert: true },
  );
}
