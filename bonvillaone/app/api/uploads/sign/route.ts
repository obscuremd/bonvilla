// ════════════════════════════════════════════════
// app/api/uploads/sign/route.ts
// POST { scope: "cms" }                 — admins: sign a CMS upload
// POST { scope: "avatar", email, otp }  — sign-up: sign one avatar upload
//                                         (needs the code that was emailed)
// Returns the parameters the browser posts straight to Cloudinary.
// ════════════════════════════════════════════════

import { NextRequest, NextResponse } from "next/server";
import { getSession, requireAdmin } from "@/lib/session";
import { verifyOtp } from "@/lib/otp";
import { signUpload } from "@/lib/cloudinary";

export async function POST(req: NextRequest) {
  const body = await req.json().catch(() => ({}));

  if (body.scope === "cms") {
    try {
      await requireAdmin();
    } catch (err) {
      const forbidden = err instanceof Error && err.message === "Forbidden";
      return NextResponse.json(
        { error: forbidden ? "Forbidden" : "Sign in required" },
        { status: forbidden ? 403 : 401 },
      );
    }
  } else if (body.scope === "avatar") {
    const signedIn = await getSession();
    if (!signedIn) {
      const valid =
        typeof body.email === "string" &&
        typeof body.otp === "string" &&
        (await verifyOtp(body.email, body.otp, { consume: false }));
      if (!valid)
        return NextResponse.json(
          { error: "Invalid or expired code" },
          { status: 401 },
        );
    }
  } else {
    return NextResponse.json({ error: "Unknown upload scope" }, { status: 400 });
  }

  try {
    return NextResponse.json(signUpload(body.scope));
  } catch (err) {
    console.error("uploads/sign:", err);
    return NextResponse.json(
      { error: "Uploads are not configured" },
      { status: 500 },
    );
  }
}
