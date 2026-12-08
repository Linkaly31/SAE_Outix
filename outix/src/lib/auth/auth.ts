import { betterAuth } from "better-auth";
import { createAuthMiddleware, APIError } from "better-auth/api";
import { drizzleAdapter } from "@better-auth/drizzle-adapter";
import { username, admin } from "better-auth/plugins";
import { nextCookies } from "better-auth/next-js";

import { db } from "@/db";
import { ac, roles } from "./permissions";

// Routes that cannot target an existing admin account
const PROTECTED_ADMIN_TARGET_PATHS = new Set([
  "/admin/remove-user",
  "/admin/set-role",
  "/admin/update-user",
  "/admin/set-user-password",
  "/admin/ban-user",
  "/admin/unban-user",
  "/admin/impersonate-user",
]);

export const auth = betterAuth({
  secret: process.env.BETTER_AUTH_SECRET,
  baseURL: process.env.BETTER_AUTH_URL,

  database: drizzleAdapter(db, {
    provider: "mysql",
  }),

  emailAndPassword: {
    enabled: true,
    disableSignUp: false,
    minPasswordLength: 8,
  },

  user: {
    additionalFields: {
      firstName: { type: "string", required: true },
      lastName: { type: "string", required: true },
    },
  },

  hooks: {
    before: createAuthMiddleware(async (ctx) => {
      const body = ctx.body as
        | {
            userId?: string;
            role?: string | string[];
            data?: {
              role?: string | string[];
            };
          }
        | undefined;

      if (!body) return;

      // Prevent admin creation and promotion through the application
      const roleChangingPaths = ["/admin/create-user", "/admin/update-user", "/admin/set-role"];

      if (roleChangingPaths.includes(ctx.path)) {
        const requestedRoles = [
          body.role,
          body.data?.role,
        ].flatMap((role) =>
          Array.isArray(role) ? role : role ? [role] : []
        );

        if (requestedRoles.includes("admin")) {
          throw new APIError("FORBIDDEN", {
            message: "Admin accounts can only be created through the seed script.",
            code: "ADMIN_ROLE_PROTECTED",
          });
        }
      }

      // Protect existing admin accounts from administrative operations
      if (!PROTECTED_ADMIN_TARGET_PATHS.has(ctx.path) || !body.userId) {
        return;
      }

      const target = await ctx.context.internalAdapter.findUserById(
        body.userId
      );

      if ((target as { role?: string } | null)?.role === "admin") {
        throw new APIError("FORBIDDEN", {
          message: "Admin accounts cannot be edited or removed.",
          code: "ADMIN_ACCOUNT_PROTECTED",
        });
      }
    }),
  },

  plugins: [
    username(),
    admin({
      ac,
      roles,
      defaultRole: "visitor",
      adminRoles: ["admin"],
    }),
    nextCookies(), // must stay last
  ],
});