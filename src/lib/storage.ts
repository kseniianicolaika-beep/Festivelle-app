import { DeleteObjectCommand, GetObjectCommand, PutObjectCommand, S3Client } from "@aws-sdk/client-s3";
import { getSignedUrl } from "@aws-sdk/s3-request-presigner";

// Neon Object Storage is S3-compatible; credentials come from `neon deploy` env pull.
const s3 = new S3Client({
  region: process.env.AWS_REGION,
  endpoint: process.env.AWS_ENDPOINT_URL_S3,
  forcePathStyle: true,
  credentials: { accessKeyId: process.env.AWS_ACCESS_KEY_ID!, secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY! },
});
export const BUCKET = "assets";

// The exact byte size is part of the signature: storage rejects (403) any upload whose Content-Length differs,
// so the size limits checked in the API routes are actually enforced.
export const presignUpload = (key: string, contentType: string, size: number) =>
  getSignedUrl(s3, new PutObjectCommand({ Bucket: BUCKET, Key: key, ContentType: contentType, ContentLength: size }), {
    expiresIn: 600,
    signableHeaders: new Set(["content-length"]),
  });

export const MAX_UPLOAD = 15 * 1024 * 1024;
/** A whole number of bytes between 1 and MAX_UPLOAD, or null. */
export const uploadSize = (v: unknown) => {
  const n = Number(v);
  return Number.isInteger(n) && n > 0 && n <= MAX_UPLOAD ? n : null;
};

export const presignRead = (key: string) => getSignedUrl(s3, new GetObjectCommand({ Bucket: BUCKET, Key: key }), { expiresIn: 3600 });

/** Longer-lived signed read (max 7 days) — print providers download the file some time after the order is placed. */
export const presignReadFor = (key: string, seconds: number) =>
  getSignedUrl(s3, new GetObjectCommand({ Bucket: BUCKET, Key: key }), { expiresIn: Math.min(Math.max(seconds, 60), 604800) });

export const deleteObject = (key: string) => s3.send(new DeleteObjectCommand({ Bucket: BUCKET, Key: key }));

export const putObject = (key: string, body: Uint8Array, contentType: string) =>
  s3.send(new PutObjectCommand({ Bucket: BUCKET, Key: key, Body: body, ContentType: contentType }));
