import { Request, Response, NextFunction } from "express";
import { verifyAdminToken, AdminTokenPayload } from "../lib/jwt";

export interface AuthedRequest extends Request {
  admin?: AdminTokenPayload;
}

/** Rejects the request unless a valid, unexpired admin bearer token is present. */
export function requireAuth(
  req: AuthedRequest,
  res: Response,
  next: NextFunction
) {
  const header = req.headers.authorization || "";
  const [scheme, token] = header.split(" ");

  if (scheme !== "Bearer" || !token) {
    res.status(401).json({ error: "Authentication required." });
    return;
  }

  try {
    req.admin = verifyAdminToken(token);
    next();
  } catch {
    res
      .status(401)
      .json({ error: "Session expired or invalid. Please sign in again." });
  }
}
