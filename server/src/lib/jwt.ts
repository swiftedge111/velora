import jwt from "jsonwebtoken";
import { env } from "./env";

export interface AdminTokenPayload {
  sub: string; // admin id
  email: string;
  name: string;
}

/** Signs a 24h (configurable) admin session token. */
export function signAdminToken(payload: AdminTokenPayload): string {
  return jwt.sign(payload, env.jwtSecret, {
    expiresIn: env.jwtExpiresIn as jwt.SignOptions["expiresIn"],
  });
}

export function verifyAdminToken(token: string): AdminTokenPayload {
  const decoded = jwt.verify(token, env.jwtSecret);
  return decoded as AdminTokenPayload;
}
