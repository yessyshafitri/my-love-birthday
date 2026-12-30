import { getRole } from "@/lib/auth";
import { signedUrl } from "@/lib/storage";

// Alamat media yang stabil (/media/photo/xxx.jpg). Hanya yang sudah login boleh membuka.
// Browser menyimpan hasilnya, jadi foto yang sama tidak diminta ulang ke Supabase.
const PATH = /^(photo|video|audio)\/[0-9a-f-]{36}\.[a-z0-9]{2,5}$/;

export async function GET(_: Request, { params }: { params: Promise<{ path: string[] }> }) {
  if (!(await getRole())) return new Response("Unauthorized", { status: 401 });
  const path = (await params).path.join("/");
  if (!PATH.test(path)) return new Response("Not found", { status: 404 });
  try {
    const url = await signedUrl(path);
    return new Response(null, { status: 307, headers: { Location: url, "Cache-Control": "private, max-age=3000" } });
  } catch (error) {
    console.error("Gagal membuat link media:", error);
    return new Response("Media tidak tersedia", { status: 502 });
  }
}
