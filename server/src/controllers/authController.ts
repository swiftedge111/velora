import { Request, Response, NextFunction } from "express";
import bcrypt from "bcryptjs";
import { z } from "zod";
import { prisma } from "../lib/prisma";
import { signAdminToken } from "../lib/jwt";
import { HttpError } from "../middleware/error";
import { AuthedRequest } from "../middleware/auth";

const loginSchema = z.object({
  email: z.string().trim().min(1, "Email is required").email("Enter a valid email"),
  password: z.string().min(1, "Password is required"),
});

export async function login(req: Request, res: Response, next: NextFunction) {
  try {
    const parsed = loginSchema.safeParse(req.body);
    if (!parsed.success) {
      throw new HttpError(400, parsed.error.issues[0]?.message || "Invalid input");
    }
    const email = parsed.data.email.toLowerCase();

    const admin = await prisma.admin.findUnique({ where: { email } });
    // Generic message — don't reveal whether the email exists.
    if (!admin) throw new HttpError(401, "Invalid email or password");

    const ok = await bcrypt.compare(parsed.data.password, admin.passwordHash);
    if (!ok) throw new HttpError(401, "Invalid email or password");

    const token = signAdminToken({ sub: admin.id, email: admin.email, name: admin.name });
    res.json({
      token,
      admin: { id: admin.id, email: admin.email, name: admin.name },
    });
  } catch (err) {
    next(err);
  }
}

export async function me(req: AuthedRequest, res: Response, next: NextFunction) {
  try {
    if (!req.admin) throw new HttpError(401, "Authentication required");
    const admin = await prisma.admin.findUnique({ where: { id: req.admin.sub } });
    if (!admin) throw new HttpError(401, "Account no longer exists");
    res.json({ admin: { id: admin.id, email: admin.email, name: admin.name } });
  } catch (err) {
    next(err);
  }
}
