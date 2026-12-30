"use client";
import { useEffect, useState } from "react";
import { setMusic } from "@/app/actions";
import { UPLOAD_RULES } from "@/lib/defaults";
import { uploadFile } from "@/lib/upload";
import { Modal } from "./modal";
import { useMusic } from "./music";

function MusicForm({ title, done }: { title: string; done: () => void }) {
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function save(newTitle: string, file: File | null, reset: boolean) {
    setBusy(true);
    setError("");
    try {
      let path: string | null = null;
      if (!reset) {
        if (!file?.size) return setError("Pilih file lagunya dulu.");
        const uploaded = await uploadFile("audio", file);
        if ("error" in uploaded) return setError(uploaded.error);
        path = uploaded.path;
      }
      const result = await setMusic({ title: newTitle, path });
      if (result.error) return setError(result.error);
      done();
    } catch {
      setError("Gagal menyimpan lagu.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <form
      className="flex flex-col gap-3"
      onSubmit={(e) => {
        e.preventDefault();
        const data = new FormData(e.currentTarget);
        save(String(data.get("title")), data.get("file") as File, false);
      }}
    >
      <label className="flex flex-col gap-1 text-sm font-semibold">
        Judul Lagu
        <input name="title" defaultValue={title} required maxLength={120} className="field font-normal" />
      </label>
      <label className="flex flex-col gap-1 text-sm font-semibold">
        File lagu (maks. {UPLOAD_RULES.audio.maxMb} MB)
        <input type="file" name="file" accept="audio/*" className="field text-sm font-normal" />
      </label>
      {error && <p role="alert" className="text-sm text-primary">{error}</p>}
      <button disabled={busy} className="btn-primary">{busy ? "Menyimpan..." : "Simpan Lagu"}</button>
      <button type="button" disabled={busy} onClick={() => save("", null, true)} className="btn-soft">Kembali ke lagu bawaan</button>
    </form>
  );
}

export function MusicBar({ src, title, isAdmin }: { src: string; title: string; isAdmin: boolean }) {
  const { playing, start, stop, toggle } = useMusic();
  const [editing, setEditing] = useState(false);
  const [close] = useState(() => () => setEditing(false));

  // Putar otomatis; kalau diblokir browser, mulai pada sentuhan pertama.
  useEffect(() => {
    const onFirstTap = (event: Event) => {
      if (!(event.target as Element).closest("[data-music], video")) start(src).catch(() => {});
    };
    start(src).catch(() => document.addEventListener("click", onFirstTap, { once: true, capture: true }));
    return () => document.removeEventListener("click", onFirstTap, { capture: true });
  }, [src, start]);

  // Hentikan lagu saat keluar dari halaman utama
  useEffect(() => stop, [stop]);

  return (
    <aside data-music aria-label="Pemutar musik" className="fixed inset-x-0 bottom-0 z-30 border-t border-line bg-surface px-4 pt-2 pb-[max(0.5rem,env(safe-area-inset-bottom))] shadow-lg">
      <div className="mx-auto flex max-w-md items-center gap-3">
        <button type="button" onClick={toggle} aria-label={playing ? "Jeda musik" : "Putar musik"} className="grid size-11 shrink-0 cursor-pointer place-items-center rounded-full bg-primary text-white">
          {playing ? "❚❚" : "▶"}
        </button>
        <div className="min-w-0 flex-1">
          <p className="truncate text-sm font-semibold">{title}</p>
          <p className="text-xs text-muted">{playing ? "Sedang diputar 🎶" : "Dijeda"}</p>
        </div>
        {isAdmin && <button type="button" onClick={() => setEditing(true)} className="btn-soft !px-4 !py-1.5 !text-xs">Edit Lagu</button>}
      </div>
      {editing && (
        <Modal title="Edit Lagu Latar" onClose={close}>
          <MusicForm title={title} done={close} />
        </Modal>
      )}
    </aside>
  );
}
