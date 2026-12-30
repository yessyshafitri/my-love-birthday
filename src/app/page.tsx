import { redirect } from "next/navigation";
import { EditContent } from "@/components/edit-content";
import { Header } from "@/components/header";
import { Moments, type MomentView } from "@/components/moments";
import { MusicBar } from "@/components/music-bar";
import { Reveal } from "@/components/reveal";
import { GiftSurprise, LetterSurprise } from "@/components/surprises";
import { getRole } from "@/lib/auth";
import { db, withRetry } from "@/lib/db";
import { DEFAULT_SONG, DEFAULTS, type ContentKey } from "@/lib/defaults";
import { signedUrls } from "@/lib/storage";

export default async function Home() {
  const role = await getRole();
  if (!role) redirect("/login");
  const isAdmin = role === "admin";

  const [row, moments] = await withRetry(() =>
    Promise.all([
      db().content.findUnique({ where: { id: 1 } }),
      db().moment.findMany({ orderBy: { createdAt: "desc" } }),
    ]),
  );
  const text = (key: ContentKey) => row?.[key] || DEFAULTS[key];
  const paths = moments.map((m) => m.mediaPath);
  if (row?.musicPath) paths.push(row.musicPath);
  const urls = await signedUrls(paths);

  const views: MomentView[] = moments.map((m) => ({
    id: m.id,
    type: m.type === "video" ? "video" : "photo",
    title: m.title,
    description: m.description,
    url: urls[m.mediaPath] ?? null,
  }));

  return (
    <>
      <Header isAdmin={isAdmin} />
      <main className="pb-24">
        <section id="ucapan-singkat" className="border-b border-line bg-soft/60 px-4 py-10">
          <div className="mx-auto flex max-w-md flex-col items-center gap-4 text-center">
            <Reveal><span className="rounded-full bg-pink px-4 py-1 text-xs font-semibold">🎂 Hari Spesialmu</span></Reveal>
            <Reveal delay={100}><h1 className="font-display text-[34px] leading-11 font-bold break-words text-balance">{text("greetingTitle")}</h1></Reveal>
            <Reveal delay={200}><p className="break-words whitespace-pre-line text-muted text-pretty">{text("greetingBody")}</p></Reveal>
            {isAdmin && (
              <EditContent label="Ubah Ucapan Singkat" fields={[
                { name: "greetingTitle", label: "Judul Ucapan", value: text("greetingTitle") },
                { name: "greetingBody", label: "Ucapan Singkat", value: text("greetingBody"), rows: 4 },
              ]} />
            )}
          </div>
        </section>

        <section id="special-letter" className="border-b border-line px-4 py-10">
          <div className="mx-auto flex max-w-md flex-col items-center gap-4 text-center">
            <Reveal>
              <p className="eyebrow">Special Letter</p>
              <h2 className="title">Klik Amplop Suratnya</h2>
              <p className="mt-2 text-muted">Klik amplopnya sayangg ada surat spesial buat kamu dari aku.</p>
            </Reveal>
            <Reveal delay={120} className="w-full">
              <LetterSurprise title={text("letterTitle")} body={text("letterBody")} signature={text("letterSignature")} />
            </Reveal>
            {isAdmin && (
              <EditContent label="Ubah Surat" fields={[
                { name: "letterTitle", label: "Judul / Sapaan", value: text("letterTitle") },
                { name: "letterBody", label: "Isi Surat", value: text("letterBody"), rows: 8 },
                { name: "letterSignature", label: "Tanda Tangan", value: text("letterSignature") },
              ]} />
            )}
          </div>
        </section>

        <section id="kotak-kado" className="border-b border-line bg-soft/60 px-4 py-10">
          <div className="mx-auto flex max-w-md flex-col items-center gap-4 text-center">
            <Reveal>
              <p className="eyebrow">Kotak Kado</p>
              <h2 className="title">Buka Kado Spesialmu</h2>
              <p className="mt-2 text-muted">Penasaran sama isinya? Klik kadonya sayangg.</p>
            </Reveal>
            <Reveal delay={120} className="w-full">
              <GiftSurprise message={text("giftCardText")} />
            </Reveal>
            {isAdmin && (
              <EditContent label="Ubah Kata Kartu" fields={[{ name: "giftCardText", label: "Isi Kartu Ucapan", value: text("giftCardText"), rows: 4 }]} />
            )}
          </div>
        </section>

        <section id="our-moment" className="px-4 py-10">
          <div className="mx-auto max-w-md">
            <Moments moments={views} isAdmin={isAdmin} />
          </div>
        </section>
      </main>
      <MusicBar src={(row?.musicPath && urls[row.musicPath]) || DEFAULT_SONG} title={row?.musicPath ? text("musicTitle") : DEFAULTS.musicTitle} isAdmin={isAdmin} />
    </>
  );
}