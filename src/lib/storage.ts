import "server-only";
import { createClient } from "@supabase/supabase-js";

const BUCKET = "media"; // bucket PRIVAT, dibuat otomatis saat upload pertama

function client() {
  const url = process.env.SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !key) throw new Error("SUPABASE_URL / SUPABASE_SERVICE_ROLE_KEY belum diisi");
  return createClient(url, key, { auth: { persistSession: false } });
}

export async function createUploadUrl(path: string) {
  const supabase = client();
  const { error: bucketError } = await supabase.storage.getBucket(BUCKET);
  if (bucketError) {
    const { error } = await supabase.storage.createBucket(BUCKET, { public: false });
    if (error && !/already exists/i.test(error.message)) throw error;
  }
  const { data, error } = await supabase.storage.from(BUCKET).createSignedUploadUrl(path);
  if (error) throw error;
  return data.signedUrl;
}

export async function signedUrl(path: string) {
  const { data, error } = await client().storage.from(BUCKET).createSignedUrl(path, 60 * 60);
  if (error) throw error;
  return data.signedUrl;
}

/** (tidak dipakai lagi oleh halaman utama) Link sementara (6 jam) supaya foto/video tidak bisa diakses publik. */
export async function signedUrls(paths: string[]): Promise<Record<string, string>> {
  if (paths.length === 0) return {};
  try {
    const { data, error } = await client().storage.from(BUCKET).createSignedUrls(paths, 60 * 60 * 6);
    if (error) throw error;
    return Object.fromEntries(data.flatMap((d) => (d.path && d.signedUrl ? [[d.path, d.signedUrl]] : [])));
  } catch (error) {
    console.error("Gagal membuat link media:", error);
    return {};
  }
}

export async function removeFile(path: string) {
  const { error } = await client().storage.from(BUCKET).remove([path]);
  if (error) console.error("Gagal menghapus file:", error.message);
}