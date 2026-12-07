// ════════════════════════════════════════════════
// app/api/auth/register/route.ts
// POST — verify OTP + create user account
// ════════════════════════════════════════════════

import { NextRequest, NextResponse } from "next/server";
import { connectDB, User } from "@/models/model";
import bcrypt from "bcryptjs";
import { SignJWT } from "jose";
import { normalizeEmail, verifyOtp } from "@/lib/otp";
import { isOwnUpload } from "@/lib/cloudinary";

export async function POST(req: NextRequest) {
  await connectDB();
  const body = await req.json().catch(() => ({}));
  const { name, password, otp, avatarUrl } = body;

  if (!name || typeof body.email !== "string" || !password || typeof otp !== "string") {
    return NextResponse.json(
      { error: "All fields are required" },
      { status: 400 },
    );
  }
  const email = normalizeEmail(body.email);

  // Only accept avatars uploaded to our own Cloudinary avatar folder
  if (avatarUrl != null && (typeof avatarUrl !== "string" || !isOwnUpload(avatarUrl, "avatar"))) {
    return NextResponse.json({ error: "Invalid avatar" }, { status: 400 });
  }

  // Check (and use up) the emailed code
  if (!(await verifyOtp(email, otp, { consume: true }))) {
    return NextResponse.json(
      { error: "Invalid or expired code" },
      { status: 400 },
    );
  }

  // Check email not already registered
  const exists = await User.findOne({ email });
  if (exists)
    return NextResponse.json(
      { error: "Email already registered" },
      { status: 409 },
    );

  // Hash password
  const passwordHash = await bcrypt.hash(password, 12);

  // Create user
  const user = await User.create({
    name,
    email,
    role: "customer",
    passwordHash,
    avatarUrl: avatarUrl ?? null,
    isActive: true,
  });

  // Issue JWT session token
  const sessionToken = await new SignJWT({
    userId: user._id.toString(),
    role: user.role,
  })
    .setProtectedHeader({ alg: "HS256" })
    .setExpirationTime("30d")
    .sign(new TextEncoder().encode(process.env.JWT_SECRET!));

  const response = NextResponse.json({
    user: {
      _id: user._id,
      name: user.name,
      email: user.email,
      role: user.role,
      avatarUrl: user.avatarUrl,
    },
  });
  response.cookies.set("bon_session", sessionToken, {
    httpOnly: true,
    maxAge: 60 * 60 * 24 * 30,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
  });
  return response;
}
