import { betterAuth } from "better-auth";
import { mongodbAdapter } from "better-auth/adapters/mongodb";
import { MongoClient } from "mongodb";
import { nextCookies } from "better-auth/next-js";


const globalWithMongo = global;
if (!globalWithMongo._mongoClient) {
  globalWithMongo._mongoClient = new MongoClient(process.env.MONGODB_URI);
}
const mongoClient = globalWithMongo._mongoClient;

export const auth = betterAuth({
  // ── Database 
  database: mongodbAdapter(mongoClient.db("recipehub")),

  // Email / Password 
  emailAndPassword: {
    enabled: true,
    minPasswordLength: 6,
  },

  //  Google OAuth 
  socialProviders: {
    google: {
      clientId: process.env.GOOGLE_CLIENT_ID,
      clientSecret: process.env.GOOGLE_CLIENT_SECRET,
    },
  },

  //  Session 
  session: {
    expiresIn: 60 * 60 * 24 * 7, 
    cookieCache: {
      enabled: true,
      maxAge: 60 * 5, 
    },
  },

  // User extra fields 
  user: {
    additionalFields: {
      role:      { type: "string", defaultValue: "user" },
      isBlocked: { type: "boolean", defaultValue: false },
      isPremium: { type: "boolean", defaultValue: false },
      image:     { type: "string", defaultValue: "" },
    },
  },


  secret: process.env.BETTER_AUTH_SECRET,

 
  baseURL: process.env.NEXTAUTH_URL || "http://localhost:3000",

 
  plugins: [nextCookies()],
});
