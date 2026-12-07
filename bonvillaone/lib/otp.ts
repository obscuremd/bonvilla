// lib/otp.ts — email verification codes used during sign-up.
// Codes are stored as an HMAC (never in plain text), can be re-sent at most
// once a minute per address, and lock after MAX_ATTEMPTS wrong guesses.
import "server-only";
import crypto from "crypto";
import { Schema, model, models, type Model } from "mongoose";
import { connectDB } from "@/models/model";

const CODE_TTL_MS = 10 * 60 * 1000;
const RESEND_COOLDOWN_MS = 60 * 1000;
const MAX_ATTEMPTS = 5;

interface IEmailOtp {
  email: string;
  codeHash: string;
  attempts: number;
  lastSentAt: Date;
  expiresAt: Date;
}

const EmailOtpSchema = new Schema<IEmailOtp>({
  email: { type: String, required: true, unique: true },
  codeHash: { type: String, required: true },
  attempts: { type: Number, default: 0 },
  lastSentAt: { type: Date, required: true },
  expiresAt: { type: Date, required: true, expires: 0 }, // TTL cleanup
});

const EmailOtp: Model<IEmailOtp> =
  models.EmailOtp || model<IEmailOtp>("EmailOtp", EmailOtpSchema);

let indexesReady: Promise<unknown> | null = null;
async function ready() {
  await connectDB();
  // The unique index on email is what makes the resend cooldown atomic.
  indexesReady ??= EmailOtp.init();
  await indexesReady;
}

export function normalizeEmail(email: string) {
  return email.trim().toLowerCase();
}

function hashCode(code: string) {
  const secret = process.env.JWT_SECRET;
  if (!secret) throw new Error("JWT_SECRET not set");
  return crypto.createHmac("sha256", secret).update(code).digest();
}

/** Creates a fresh code for `email`, or returns null if one was sent less than a minute ago. */
export async function issueOtp(rawEmail: string): Promise<string | null> {
  await ready();
  const email = normalizeEmail(rawEmail);
  const now = Date.now();
  const code = crypto.randomInt(100000, 1000000).toString();
  try {
    // Matches only when no code exists or the last one is past the cooldown;
    // otherwise the upsert collides with the unique email index.
    await EmailOtp.updateOne(
      { email, lastSentAt: { $lte: new Date(now - RESEND_COOLDOWN_MS) } },
      {
        $set: {
          codeHash: hashCode(code).toString("hex"),
          attempts: 0,
          lastSentAt: new Date(now),
          expiresAt: new Date(now + CODE_TTL_MS),
        },
      },
      { upsert: true },
    );
  } catch (err) {
    if ((err as { code?: number }).code === 11000) return null;
    throw err;
  }
  return code;
}

/**
 * Checks a code. Every check counts as an attempt; a correct one is refunded
 * when `consume` is false (so the same code can authorise the avatar upload
 * and then the registration itself).
 */
export async function verifyOtp(
  rawEmail: string,
  code: string,
  { consume }: { consume: boolean },
): Promise<boolean> {
  if (!/^\d{6}$/.test(code)) return false;
  await ready();
  const email = normalizeEmail(rawEmail);
  const doc = await EmailOtp.findOneAndUpdate(
    { email, attempts: { $lt: MAX_ATTEMPTS }, expiresAt: { $gt: new Date() } },
    { $inc: { attempts: 1 } },
    { new: true },
  );
  if (!doc) return false;

  const match = crypto.timingSafeEqual(
    Buffer.from(doc.codeHash, "hex"),
    hashCode(code),
  );
  if (!match) return false;

  if (consume) await EmailOtp.deleteOne({ _id: doc._id });
  else await EmailOtp.updateOne({ _id: doc._id }, { $inc: { attempts: -1 } });
  return true;
}
