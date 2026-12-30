import fs from "node:fs/promises";
import path from "node:path";
import crypto from "node:crypto";

export interface StorageConfig {
  driver: "local" | "s3";
  bucket?: string;
  endpoint?: string;
  publicUrl?: string;
}

export interface SaveUploadedAssetParams {
  buffer: Buffer;
  filename: string;
  contentType?: string;
}

export interface SaveUploadedAssetResult {
  url: string;
  driver: "local" | "s3-fallback-local" | "s3";
  contentType?: string;
  filename: string;
}

export function getStorageConfig(): StorageConfig {
  return {
    driver: process.env.STORAGE_DRIVER === "s3" ? "s3" : "local",
    bucket: process.env.S3_BUCKET,
    endpoint: process.env.S3_ENDPOINT,
    publicUrl: process.env.S3_PUBLIC_URL,
  };
}

function sanitizeFilename(filename: string): string {
  const ext = path.extname(filename).toLowerCase().replace(/[^a-z0-9.]/g, "");
  const base = path
    .basename(filename, path.extname(filename))
    .toLowerCase()
    .replace(/[^a-z0-9-_]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 64);

  const uniqueSuffix = `${Date.now()}-${crypto.randomBytes(4).toString("hex")}`;
  return `${base || "asset"}-${uniqueSuffix}${ext}`;
}

export async function saveUploadedAsset({
  buffer,
  filename,
  contentType,
}: SaveUploadedAssetParams): Promise<SaveUploadedAssetResult> {
  const config = getStorageConfig();
  const safeName = sanitizeFilename(filename);
  const uploadsDir = path.join(process.cwd(), "public", "uploads");

  await fs.mkdir(uploadsDir, { recursive: true });
  await fs.writeFile(path.join(uploadsDir, safeName), buffer);

  return {
    url: `/uploads/${safeName}`,
    driver: config.driver === "s3" ? "s3-fallback-local" : "local",
    contentType,
    filename: safeName,
  };
}
