import { betterAuth } from "better-auth";
import { mongodbAdapter } from "better-auth/adapters/mongodb";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { MongoClient } from "mongodb";
import dns from "node:dns";
import { initializeUserBoard } from "../init-user-board";

const MONGODB_URI = process.env.MONGODB_URI || "mongodb://localhost:27017/jobapplication";
const MONGODB_DB_NAME = process.env.MONGODB_DB_NAME || "jobapplication";
const MONGODB_DNS_SERVERS = (process.env.MONGODB_DNS_SERVERS || "8.8.8.8,1.1.1.1")
  .split(",")
  .map((value) => value.trim())
  .filter(Boolean);

if (MONGODB_URI.startsWith("mongodb+srv://") && MONGODB_DNS_SERVERS.length > 0) {
  dns.setServers(MONGODB_DNS_SERVERS);
}

const globalForMongo = globalThis as typeof globalThis & {
  mongoClient?: MongoClient;
};

const client = globalForMongo.mongoClient ?? new MongoClient(MONGODB_URI);

if (process.env.NODE_ENV !== "production") {
  globalForMongo.mongoClient = client;
}

const db = client.db(MONGODB_DB_NAME);


export const auth = betterAuth({
  database: mongodbAdapter(db, {
    client,
  }),
  session: {
    cookieCache: {
      enabled: true,
      maxAge: 60 * 60,
    },
  },
  emailAndPassword: {
    enabled: true,
  },
  databaseHooks: {
    user: {
      create: {
        after: async (user) => {
          if (user.id) {
            try {
              await initializeUserBoard(user.id);
            } catch (error) {
              // Do not fail sign-up when board bootstrap fails.
              console.error("Failed to initialize user board", error);
            }
          }
        },
      },
    },
  },
});

export async function getSession() {
  try {
    const result = await auth.api.getSession({
      headers: await headers(),
    });

    return result;
  } catch (error) {
    console.error("Failed to get auth session", error);
    return null;
  }
}

export async function signOut() {
  const result = await auth.api.signOut({
    headers: await headers(),
  });

  if (result.success) {
    redirect("/sign-in");
  }
}

// function initializeUserBoard(id: string) {
//   return id;
// }
