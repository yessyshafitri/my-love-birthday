"use server";

import { createHash, randomUUID } from "node:crypto";
import { revalidatePath } from "next/cache";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { checkCredentials, createSession, destroySession, requireAdmin } from "@/lib/auth";
import { db } from "@/lib/db";
import { DEFAULTS, UPLOAD_RULES, type ContentKey, type UploadKind } from "@/lib/defaults";
import { createUploadUrl, removeFile } from "@/lib/storage";

export type FormState = { error?: string; ok?: number };

const WINDOW_MS = 15 * 60 * 1000;

export async function login(_: FormState, form: FormData): Promise<FormState> {
  const username = String(form.get("username") ?? "").trim().toLowerCase();
  const password = String(form.get("password") ?? "").trim();
  try {
    const ip = (await headers()).get("x-forwarded-for")?.split(",")[0]?.trim() || "local";
    const ipHash = createHash("sha256").update(`${ip}:${process.env.SESSION_SECRET}`).digest("hex");

    // Catat dulu, baru hitung, supaya request paralel tidak lolos.
    const attempt = await db().loginAttempt.create({ data: { ipHash } });
    const [fromIp, total] = await Promise.all([
      db().loginAttempt.count({ where: { ipHash, createdAt: { gte: new Date(Date.now() - WINDOW_MS) } } }),
      db().loginAttempt.count({ where: { createdAt: { gte: new Date(Date.now() - 60 * 60 * 1000) } } }),
    ]);
    if (fromIp > 5 || total > 50) {
      await db().loginAttempt.delete({ where: { id: attempt.id } });
      return { error: "Terlalu banyak percobaan. Coba lagi beberapa menit lagi." };
    }

    const role = checkCredentials(username, password);
    if (!role) return { error: "Akun atau kata sandi tidak sesuai." };

    await db().loginAttempt.deleteMany({
      where: { OR: [{ ipHash }, { createdAt: { lt: new Date(Date.now() - 24 * 60 * 60 * 1000) } }] },
    });
    await createSession(role);
  } catch (error) {
    console.error(error);
    return { error: "Server belum siap. Periksa environment variable dan database." };
  }
  redirect("/");
}

export async function logout() {
  await destroySession();
  redirect("/login");
}

async function upsertContent(data: Partial<Record<ContentKey | "musicPath", string | null>>) {
  await db().content.upsert({ where: { id: 1 }, create: { id: 1, ...data }, update: data });
  revalidatePath("/");
}

export async function saveContent(_: FormState, form: FormData): Promise<FormState> {
  await requireAdmin();
  const data: Partial<Record<ContentKey, string>> = {};
  for (const key of Object.keys(DEFAULTS) as ContentKey[]) {
    const value = String(form.get(key) ?? "").trim();
    if (value) data[key] = value.slice(0, 5000);
  }
  try {
    await upsertContent(data);
  } catch (error) {
    console.error(error);
    return { error: "Gagal menyimpan. Coba lagi." };
  }
  return { ok: Date.now() };
}

export async function prepareUpload(kind: UploadKind, contentType: string, size: number, fileName: string) {
  await requireAdmin();
  const rule = UPLOAD_RULES[kind];
  if (!rule || !rule.mime.test(contentType)) return { error: `Format harus ${rule?.label ?? "yang didukung"}.` };
  if (size > rule.maxMb * 1024 * 1024) return { error: `Ukuran file maksimal ${rule.maxMb} MB.` };
  const ext = /\.([a-z0-9]{2,5})$/i.exec(fileName)?.[1]?.toLowerCase() ?? "bin";
  const path = `${kind}/${randomUUID()}.${ext}`;
  try {
    return { path, signedUrl: await createUploadUrl(path) };
  } catch (error) {
    console.error(error);
    return { error: "Gagal menyiapkan upload. Periksa konfigurasi Supabase Storage." };
  }
}

const validPath = (kind: UploadKind, path: string) => new RegExp(`^${kind}/[0-9a-f-]{36}\\.[a-z0-9]{2,5}$`).test(path);

export async function addMoment(input: { type: "photo" | "video"; title: string; description: string; path: string }) {
  await requireAdmin();
  const type = input.type === "video" ? "video" : "photo";
  const title = input.title.trim().slice(0, 120);
  const description = input.description.trim().slice(0, 600);
  if (!title || !description || !validPath(type, input.path)) return { error: "Data momen belum lengkap." };
  await db().moment.create({ data: { type, title, description, mediaPath: input.path } });
  revalidatePath("/");
  return {};
}

export async function updateMoment(_: FormState, form: FormData): Promise<FormState> {
  await requireAdmin();
  const id = String(form.get("id") ?? "");
  const title = String(form.get("title") ?? "").trim().slice(0, 120);
  const description = String(form.get("description") ?? "").trim().slice(0, 600);
  if (!id || !title || !description) return { error: "Judul dan cerita wajib diisi." };
  await db().moment.update({ where: { id }, data: { title, description } });
  revalidatePath("/");
  return { ok: Date.now() };
}

export async function deleteMoment(id: string) {
  await requireAdmin();
  const moment = await db().moment.delete({ where: { id } });
  await removeFile(moment.mediaPath);
  revalidatePath("/");
}

export async function setMusic(input: { title: string; path: string | null }) {
  await requireAdmin();
  const title = input.title.trim().slice(0, 120);
  if (input.path !== null && !validPath("audio", input.path)) return { error: "File lagu tidak valid." };
  const old = (await db().content.findUnique({ where: { id: 1 } }))?.musicPath;
  await upsertContent({ musicTitle: title || null, musicPath: input.path });
  if (old && old !== input.path) await removeFile(old);
  return {};
}
