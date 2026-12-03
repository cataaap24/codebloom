import { COOKIE_NAME, SESSION_DURATION_MS } from "@shared/const";
import type { Express, Request, Response } from "express";
import bcrypt from "bcryptjs";
import { z } from "zod";
import * as db from "../db";
import { getSessionCookieOptions } from "./cookies";
import { generateSessionToken } from "./jwt";

const registerSchema = z.object({
  name: z.string().trim().max(80).optional(),
  email: z.string().trim().email("Escribe un correo válido"),
  password: z.string().min(8, "La contraseña necesita al menos 8 caracteres").max(200),
});

const loginSchema = z.object({
  email: z.string().trim().email("Escribe un correo válido"),
  password: z.string().min(1, "Escribe tu contraseña"),
});

async function startSession(req: Request, res: Response, userId: number) {
  const token = await generateSessionToken(userId, SESSION_DURATION_MS);
  res.cookie(COOKIE_NAME, token, {
    ...getSessionCookieOptions(req),
    maxAge: SESSION_DURATION_MS,
  });
}

function firstIssue(error: z.ZodError) {
  return error.issues[0]?.message ?? "Datos inválidos";
}

export function registerAuthRoutes(app: Express) {
  app.post("/api/auth/register", async (req: Request, res: Response) => {
    const parsed = registerSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: firstIssue(parsed.error) });
      return;
    }
    const { email, password, name } = parsed.data;

    try {
      if (await db.getUserByEmail(email)) {
        res.status(409).json({ error: "Ya existe una cuenta con ese correo" });
        return;
      }

      const user = await db.createUser({
        email,
        name: name || email.split("@")[0],
        passwordHash: await bcrypt.hash(password, 12),
        loginMethod: "email",
      });

      await startSession(req, res, user.id);
      res.status(201).json({ success: true });
    } catch (error) {
      console.error("[Auth] Register failed", error);
      res.status(500).json({ error: "No se pudo crear la cuenta" });
    }
  });

  app.post("/api/auth/login", async (req: Request, res: Response) => {
    const parsed = loginSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: firstIssue(parsed.error) });
      return;
    }
    const { email, password } = parsed.data;

    try {
      const user = await db.getUserByEmail(email);
      // Same message for "no such user" and "wrong password" so the form
      // does not reveal which emails are registered.
      const ok = user ? await bcrypt.compare(password, user.passwordHash) : false;
      if (!user || !ok) {
        res.status(401).json({ error: "Correo o contraseña incorrectos" });
        return;
      }

      await db.updateUser(user.id, { lastSignedIn: new Date() });
      await startSession(req, res, user.id);
      res.json({ success: true });
    } catch (error) {
      console.error("[Auth] Login failed", error);
      res.status(500).json({ error: "No se pudo iniciar sesión" });
    }
  });
}
