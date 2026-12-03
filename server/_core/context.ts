import type { CreateExpressContextOptions } from "@trpc/server/adapters/express";
import type { PublicUser } from "../../drizzle/schema";
import { COOKIE_NAME } from "@shared/const";
import { verifySessionToken } from "./jwt";
import * as db from "../db";
import { parse as parseCookie } from "cookie";

export type TrpcContext = {
  req: CreateExpressContextOptions["req"];
  res: CreateExpressContextOptions["res"];
  user: PublicUser | null;
};

export async function createContext(
  opts: CreateExpressContextOptions
): Promise<TrpcContext> {
  let user: PublicUser | null = null;

  try {
    // Parse session token from cookies
    const cookies = parseCookie(opts.req.headers.cookie ?? "");
    const sessionToken = cookies[COOKIE_NAME];

    if (!sessionToken) {
      return { req: opts.req, res: opts.res, user: null };
    }

    // Verify JWT token
    const payload = await verifySessionToken(sessionToken);
    if (!payload) {
      return { req: opts.req, res: opts.res, user: null };
    }

    // Get user from database
    const found = await db.getUserById(payload.userId);
    if (found) {
      // Strip the hash here so it can never leak through `auth.me`.
      const { passwordHash: _omit, ...safeUser } = found;
      user = safeUser;
    }
  } catch (error) {
    // Authentication is optional for public procedures
    user = null;
  }

  return {
    req: opts.req,
    res: opts.res,
    user,
  };
}
