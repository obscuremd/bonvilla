// lib/cloudinary.ts — signs browser-to-Cloudinary uploads.
// The API secret stays on the server; the browser only ever receives a
// one-off signature for a fixed set of upload parameters.
import "server-only";
import crypto from "crypto";
import { v2 as cloudinary } from "cloudinary";

export type UploadScope = "cms" | "avatar";

function credentials() {
  const {
    CLOUDINARY_CLOUD_NAME: cloudName,
    CLOUDINARY_API_KEY: apiKey,
    CLOUDINARY_API_SECRET: apiSecret,
  } = process.env;
  if (!cloudName || !apiKey || !apiSecret)
    throw new Error(
      "CLOUDINARY_CLOUD_NAME, CLOUDINARY_API_KEY and CLOUDINARY_API_SECRET must be set",
    );
  return { cloudName, apiKey, apiSecret };
}

const AVATAR_PREFIX = "bonvilla/avatars/";

function paramsFor(scope: UploadScope): {
  resourceType: "auto" | "image";
  params: Record<string, string>;
} {
  if (scope === "cms") {
    // Admins only. "auto" accepts images, video/audio and other files
    // (PDFs, docs, zips...), which Cloudinary stores as "raw".
    return { resourceType: "auto", params: { folder: "bonvilla/cms" } };
  }
  // Avatars: images only, one asset per signature (fixed public_id),
  // resized on arrival so nobody can park huge files here.
  return {
    resourceType: "image",
    params: {
      public_id: AVATAR_PREFIX + crypto.randomUUID(),
      allowed_formats: "jpg,jpeg,png,webp",
      transformation: "c_limit,w_512,h_512",
    },
  };
}

export function signUpload(scope: UploadScope) {
  const { cloudName, apiKey, apiSecret } = credentials();
  const { resourceType, params } = paramsFor(scope);
  const signed = { ...params, timestamp: Math.round(Date.now() / 1000) };
  const signature = cloudinary.utils.api_sign_request(signed, apiSecret);
  return { cloudName, apiKey, resourceType, params: signed, signature };
}

/** True when `url` points at an asset in our account under the given scope. */
export function isOwnUpload(url: string, scope: UploadScope): boolean {
  const { cloudName } = credentials();
  if (!url.startsWith(`https://res.cloudinary.com/${cloudName}/`)) return false;
  return scope === "avatar"
    ? url.includes(`/image/upload/`) && url.includes(`/${AVATAR_PREFIX}`)
    : url.includes("/bonvilla/cms/");
}
