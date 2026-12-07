// ════════════════════════════════════════════════
// app/api/auth/send-otp/route.ts
// POST — generate a sign-up code and email it
//
// Public endpoint, so it is limited per address (1/min), per IP (10/hour)
// and in total (300/hour), and the email contains nothing the caller chose
// except the recipient address.
// ════════════════════════════════════════════════

import { NextRequest, NextResponse } from "next/server";
import { issueOtp, normalizeEmail } from "@/lib/otp";
import { otpEmail, sendMail } from "@/lib/mail";
import { clientIp, rateLimit } from "@/lib/rateLimit";

const EMAIL_RE = /^[^\s@<>()",;:]+@[^\s@<>()",;:]+\.[^\s@<>()",;:]+$/;

export async function POST(req: NextRequest) {
  const { email } = await req.json().catch(() => ({}));
  if (typeof email !== "string" || email.length > 254 || !EMAIL_RE.test(email.trim()))
    return NextResponse.json({ error: "Enter a valid email" }, { status: 400 });

  const tooMany = NextResponse.json(
    { error: "Too many requests. Please try again later." },
    { status: 429 },
  );
  if (!(await rateLimit(`otp-ip:${clientIp(req)}`, 10, 60 * 60))) return tooMany;
  if (!(await rateLimit("otp-global", 300, 60 * 60))) return tooMany;

  const code = await issueOtp(email);
  if (!code)
    return NextResponse.json(
      { error: "A code was just sent. Please wait a minute before asking again." },
      { status: 429 },
    );

  try {
    await sendMail(
      normalizeEmail(email),
      "Your Bonvilla verification code",
      otpEmail(code),
    );
  } catch (err) {
    console.error("send-otp: email failed", err);
    return NextResponse.json(
      { error: "We couldn't send the email. Please try again shortly." },
      { status: 502 },
    );
  }

  return NextResponse.json({ success: true });
}
