import { prepareUpload } from "@/app/actions";
import type { UploadKind } from "@/lib/defaults";

/** Upload langsung dari browser ke Supabase (tidak kena batas 4,5 MB milik Vercel). */
export async function uploadFile(kind: UploadKind, file: File): Promise<{ path: string } | { error: string }> {
  const ticket = await prepareUpload(kind, file.type, file.size, file.name);
  if (!("signedUrl" in ticket) || !ticket.signedUrl) return { error: ticket.error ?? "Upload gagal." };
  const body = new FormData();
  body.append("cacheControl", "3600");
  body.append("", file);
  const response = await fetch(ticket.signedUrl, { method: "PUT", body });
  if (!response.ok) return { error: "Upload gagal. Coba file yang lebih kecil atau periksa koneksi." };
  return { path: ticket.path };
}
