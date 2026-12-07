// lib/uploads.ts — browser helper: uploads files straight to Cloudinary using
// a short-lived signature from /api/uploads/sign. Returns the secure URLs.

export type UploadScope = "cms" | "avatar";

type SignedUpload = {
  cloudName: string;
  apiKey: string;
  resourceType: string;
  params: Record<string, string | number>;
  signature: string;
};

async function uploadOne(
  file: File,
  scope: UploadScope,
  proof?: { email: string; otp: string },
): Promise<string> {
  const signRes = await fetch("/api/uploads/sign", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ scope, ...proof }),
  });
  const signed = await signRes.json().catch(() => ({}));
  if (!signRes.ok) throw new Error(signed.error ?? "Upload not allowed");
  const s = signed as SignedUpload;

  const form = new FormData();
  form.append("file", file);
  form.append("api_key", s.apiKey);
  form.append("signature", s.signature);
  for (const [k, v] of Object.entries(s.params)) form.append(k, String(v));

  const res = await fetch(
    `https://api.cloudinary.com/v1_1/${s.cloudName}/${s.resourceType}/upload`,
    { method: "POST", body: form },
  );
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data?.error?.message ?? "Upload failed");
  return data.secure_url as string;
}

export async function uploadFiles(
  files: File[],
  opts: { scope: UploadScope; email?: string; otp?: string },
): Promise<{ message: "success" | "error"; data: string[]; error?: string }> {
  if (!files || files.length === 0) return { message: "error", data: [] };
  const proof =
    opts.email && opts.otp ? { email: opts.email, otp: opts.otp } : undefined;
  try {
    const urls = await Promise.all(
      files.map((f) => uploadOne(f, opts.scope, proof)),
    );
    return { message: "success", data: urls };
  } catch (err) {
    console.error("Upload failed:", err);
    return {
      message: "error",
      data: [],
      error: err instanceof Error ? err.message : "Upload failed",
    };
  }
}
