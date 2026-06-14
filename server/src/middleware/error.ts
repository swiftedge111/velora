import { Request, Response, NextFunction } from "express";

/** Throw this from controllers for predictable, client-facing error responses. */
export class HttpError extends Error {
  status: number;
  constructor(status: number, message: string) {
    super(message);
    this.status = status;
  }
}

export function notFound(_req: Request, res: Response) {
  res.status(404).json({ error: "Not found." });
}

export function errorHandler(
  err: unknown,
  _req: Request,
  res: Response,
  _next: NextFunction
) {
  if (err instanceof HttpError) {
    res.status(err.status).json({ error: err.message });
    return;
  }
  console.error("[velora] Unhandled error:", err);
  res.status(500).json({ error: "Something went wrong on our end." });
}
