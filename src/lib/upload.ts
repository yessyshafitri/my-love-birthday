import { prepareUpload } from "@/app/actions";
import type { UploadKind } from "@/lib/defaults";

/** Kecilkan foto (maks. 1600 px, JPEG) agar cepat diunggah dan cepat dibuka. */
async function shrinkPhoto(file: File): Promise<File> {
  if (!/^image\/(jpeg|png|webp)$/.test(file.type)) return file; // GIF dibiarkan
  try {
    const bitmap = await createImageBitmap(file, { imageOrientation: "from-image" });
    const scale = Math.min(1, 1600 / Math.max(bitmap.width, bitmap.height));
    const canvas = document.createElement("canvas");
    canvas.width = Math.round(bitmap.width * scale);
    canvas.height = Math.round(bitmap.height * scale);
    const ctx = canvas.getContext("2d");
    if (!ctx) return file;
    ctx.fillStyle = "#fff";
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
    const blob = await new Promise<Blob | null>((done) => canvas.toBlob(done, "image/jpeg", 0.82));
    if (!blob || blob.size >= file.size) return file;
    return new File([blob], file.name.replace(/\.[^.]+$/, "") + ".jpg", { type: "image/jpeg" });
  } catch {
    return file;
  }
}

/** Upload langsung dari browser ke Supabase (tidak kena batas 4,5 MB milik Vercel). */
export async function uploadFile(kind: UploadKind, original: File): Promise<{ path: string } | { error: string }> {
  const file = kind === "photo" ? await shrinkPhoto(original) : original;
  const ticket = await prepareUpload(kind, file.type, file.size, file.name);
  if (!("signedUrl" in ticket) || !ticket.signedUrl) return { error: ticket.error ?? "Upload gagal." };
  const body = new FormData();
  body.append("cacheControl", "3600");
  body.append("", file);
  const response = await fetch(ticket.signedUrl, { method: "PUT", body });
  if (!response.ok) return { error: "Upload gagal. Coba file yang lebih kecil atau periksa koneksi." };
  return { path: ticket.path };
}