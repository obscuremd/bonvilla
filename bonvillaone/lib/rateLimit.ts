// lib/rateLimit.ts — fixed-window rate limiter backed by MongoDB, so it works
// across serverless instances without extra infrastructure.
import "server-only";
import type { NextRequest } from "next/server";
import { Schema, model, models, type Model } from "mongoose";
import { connectDB } from "@/models/model";

interface IRateLimit {
  _id: string; // "<key>:<window index>"
  count: number;
  expiresAt: Date;
}

const RateLimitSchema = new Schema<IRateLimit>({
  _id: { type: String },
  count: { type: Number, default: 0 },
  expiresAt: { type: Date, required: true, expires: 0 }, // TTL cleanup
});

const RateLimit: Model<IRateLimit> =
  models.RateLimit || model<IRateLimit>("RateLimit", RateLimitSchema);

/** Counts one hit for `key`; returns false once `limit` hits land in the current window. */
export async function rateLimit(
  key: string,
  limit: number,
  windowSeconds: number,
): Promise<boolean> {
  await connectDB();
  const windowIndex = Math.floor(Date.now() / 1000 / windowSeconds);
  const doc = await RateLimit.findOneAndUpdate(
    { _id: `${key}:${windowIndex}` },
    {
      $inc: { count: 1 },
      $setOnInsert: {
        expiresAt: new Date((windowIndex + 1) * windowSeconds * 1000),
      },
    },
    { upsert: true, new: true },
  ).lean();
  return (doc?.count ?? 1) <= limit;
}

export function clientIp(req: NextRequest): string {
  return (
    req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ||
    req.headers.get("x-real-ip") ||
    "unknown"
  );
}
