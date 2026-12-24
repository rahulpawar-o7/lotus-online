import type { supabaseServer } from "@/lib/supabase/server";
type DB = Awaited<ReturnType<typeof supabaseServer>>;

const IMG = ["image/jpeg", "image/png", "image/webp"];
export function sniff(buf: Uint8Array): string | null {
  if (buf[0] === 0xff && buf[1] === 0xd8) return "image/jpeg";
  if (buf[0] === 0x89 && buf[1] === 0x50 && buf[2] === 0x4e && buf[3] === 0x47) return "image/png";
  if (buf[0] === 0x52 && buf[1] === 0x49 && buf[2] === 0x46 && buf[8] === 0x57) return "image/webp";
  if (buf[0] === 0x25 && buf[1] === 0x50 && buf[2] === 0x44 && buf[3] === 0x46) return "application/pdf";
  return null;
}

// Validates the REAL file type (magic bytes, not the extension) and size before storing.
export async function uploadFile(db: DB, uid: string, file: File | null, kind: "image" | "pdf"): Promise<{ url?: string | null; error?: string }> {
  if (!file || file.size === 0) return { url: null };
  const max = kind === "image" ? 3 * 1024 * 1024 : 10 * 1024 * 1024;
  if (file.size > max) return { error: `${kind === "image" ? "Image" : "PDF"} is too large (max ${max / 1048576} MB).` };
  const bytes = new Uint8Array(await file.arrayBuffer());
  const real = sniff(bytes);
  const ok = kind === "image" ? !!real && IMG.includes(real) : real === "application/pdf";
  if (!ok) return { error: kind === "image" ? "Image must be a real JPG, PNG or WebP file." : "File must be a real PDF." };
  const ext = real === "application/pdf" ? "pdf" : real!.split("/")[1].replace("jpeg", "jpg");
  const bucket = kind === "image" ? "images" : "documents";
  const path = `${new Date().getFullYear()}/${crypto.randomUUID()}.${ext}`;
  const { error } = await db.storage.from(bucket).upload(path, bytes, { contentType: real!, upsert: false });
  if (error) return { error: "Upload failed. Please try again." };
  await db.from("uploaded_files").insert({ bucket, path, mime_type: real!, size_bytes: file.size, uploaded_by: uid });
  return { url: db.storage.from(bucket).getPublicUrl(path).data.publicUrl };
}
