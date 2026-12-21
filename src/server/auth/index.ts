import { betterAuth } from "better-auth";
import { drizzleAdapter } from "better-auth/adapters/drizzle";
import { APIError } from "better-auth/api";
import { nextCookies } from "better-auth/next-js";
import { env } from "@/env";
import { db } from "@/server/db";
import * as schema from "@/server/db/schema";
import { provisionUser } from "./provision";

export const auth = betterAuth({
  baseURL: env.BETTER_AUTH_URL,
  secret: env.BETTER_AUTH_SECRET,
  database: drizzleAdapter(db, { provider: "pg", schema }),
  emailAndPassword: { enabled: true, minPasswordLength: 8, autoSignIn: true },
  databaseHooks: {
    user: {
      create: {
        before: async () => {
          if (!env.ALLOW_SIGNUP) {
            throw new APIError("FORBIDDEN", { message: "O cadastro está desativado." });
          }
        },
        after: async (created) => {
          await provisionUser(created.id);
        },
      },
    },
  },
  plugins: [nextCookies()], // mantém por último
});
