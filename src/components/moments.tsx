"use client";
import { useActionState, useEffect, useState, useTransition } from "react";
import { addMoment, deleteMoment, updateMoment, type FormState } from "@/app/actions";
import { UPLOAD_RULES } from "@/lib/defaults";
import { uploadFile } from "@/lib/upload";
import { Modal } from "./modal";
import { useMusic } from "./music";
import { Reveal } from "./reveal";

export type MomentView = { id: string; type: "photo" | "video"; title: string; description: string; url: string | null };

const FILTERS = [["all", "Semua"], ["photo", "Foto"], ["video", "Video"]] as const;

function AddForm({ done }: { done: () => void }) {
  const [type, setType] = useState<"photo" | "video">("photo");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    setBusy(true);
    setError("");
    try {
      const uploaded = await uploadFile(type, data.get("file") as File);
      if ("error" in uploaded) return setError(uploaded.error);
      const result = await addMoment({ type, title: String(data.get("title")), description: String(data.get("description")), path: uploaded.path });
      if (result.error) return setError(result.error);
      done();
    } catch {
      setError("Upload gagal. Coba lagi.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <form onSubmit={submit} className="flex flex-col gap-3">
      <label className="flex flex-col gap-1 text-sm font-semibold">
        Jenis Momen
        <select value={type} onChange={(e) => setType(e.target.value as "photo" | "video")} className="field font-normal">
          <option value="photo">Foto</option>
          <option value="video">Video</option>
        </select>
      </label>
      <label className="flex flex-col gap-1 text-sm font-semibold">
        File ({UPLOAD_RULES[type].label}, maks. {UPLOAD_RULES[type].maxMb} MB)
        <input key={type} type="file" name="file" required accept={type === "photo" ? "image/*" : "video/*"} className="field text-sm font-normal" />
      </label>
      <label className="flex flex-col gap-1 text-sm font-semibold">
        Judul Momen
        <input name="title" required maxLength={120} placeholder="Contoh: Jalan Malam Minggu" className="field font-normal" />
      </label>
      <label className="flex flex-col gap-1 text-sm font-semibold">
        Cerita Singkat
        <textarea name="description" required rows={3} maxLength={600} className="field font-normal" />
      </label>
      {error && <p role="alert" className="text-sm text-primary">{error}</p>}
      <button disabled={busy} className="btn-primary">{busy ? "Mengunggah..." : "Tambahkan"}</button>
    </form>
  );
}

function EditMomentForm({ moment, done }: { moment: MomentView; done: () => void }) {
  const [state, action, pending] = useActionState<FormState, FormData>(updateMoment, {});
  useEffect(() => {
    if (state.ok) done();
  }, [state.ok, done]);
  return (
    <form action={action} className="flex flex-col gap-3">
      <input type="hidden" name="id" value={moment.id} />
      <input name="title" defaultValue={moment.title} required maxLength={120} aria-label="Judul" className="field" />
      <textarea name="description" defaultValue={moment.description} required rows={3} maxLength={600} aria-label="Cerita" className="field" />
      {state.error && <p role="alert" className="text-sm text-primary">{state.error}</p>}
      <button disabled={pending} className="btn-primary">{pending ? "Menyimpan..." : "Simpan"}</button>
    </form>
  );
}

function MomentCard({ moment, isAdmin }: { moment: MomentView; isAdmin: boolean }) {
  const [editing, setEditing] = useState(false);
  const [deleting, startDelete] = useTransition();
  const [close] = useState(() => () => setEditing(false));
  const { stop } = useMusic();

  return (
    <article className="overflow-hidden rounded-3xl border border-line bg-soft shadow-sm">
      {!moment.url ? (
        <div className="grid h-48 place-items-center text-sm text-muted">Media belum bisa dimuat</div>
      ) : moment.type === "photo" ? (
        <img src={moment.url} alt={moment.title} loading="lazy" decoding="async" className="aspect-[4/3] w-full bg-pink/40 object-cover" />
      ) : (
        // Musik latar dijeda saat video diputar
        <video src={moment.url} controls playsInline preload="metadata" onPlay={stop} className="max-h-[28rem] w-full bg-black" />
      )}
      <div className="p-4">
        <span className="eyebrow">{moment.type === "photo" ? "Foto" : "Video"}</span>
        <h3 className="font-display text-xl font-semibold break-words">{moment.title}</h3>
        <p className="mt-1 break-words text-muted">{moment.description}</p>
        {isAdmin && (
          <div className="mt-3 flex gap-2">
            <button type="button" onClick={() => setEditing(true)} className="btn-soft !px-4 !py-1.5 !text-xs">Ubah</button>
            <button type="button" disabled={deleting} onClick={() => confirm(`Hapus "${moment.title}"?`) && startDelete(() => deleteMoment(moment.id))} className="btn !px-4 !py-1.5 !text-xs border border-primary text-primary">
              {deleting ? "Menghapus..." : "Hapus"}
            </button>
          </div>
        )}
      </div>
      {editing && (
        <Modal title="Ubah Momen" onClose={close}>
          <EditMomentForm moment={moment} done={close} />
        </Modal>
      )}
    </article>
  );
}

export function Moments({ moments, isAdmin }: { moments: MomentView[]; isAdmin: boolean }) {
  const [filter, setFilter] = useState<"all" | "photo" | "video">("all");
  const [adding, setAdding] = useState(false);
  const [close] = useState(() => () => setAdding(false));
  const shown = moments.filter((m) => filter === "all" || m.type === filter);

  return (
    <div className="flex flex-col gap-4">
      <Reveal className="flex items-end justify-between gap-2">
        <div>
          <p className="eyebrow">Our Moment</p>
          <h2 className="title">Kenangan Kita</h2>
        </div>
        {isAdmin && <button type="button" onClick={() => setAdding(true)} className="btn-primary !px-4 !py-1.5 !text-xs">＋ Tambah</button>}
      </Reveal>
      <Reveal>
        <div role="tablist" aria-label="Filter momen" className="inline-flex gap-1 rounded-full border border-line bg-soft p-1">
          {FILTERS.map(([value, label]) => (
            <button key={value} type="button" role="tab" aria-selected={filter === value} onClick={() => setFilter(value)} className={`cursor-pointer rounded-full px-4 py-1.5 text-xs font-semibold transition ${filter === value ? "bg-primary text-white" : "text-muted"}`}>
              {label}
            </button>
          ))}
        </div>
      </Reveal>
      {shown.length === 0 && <p className="card text-center text-muted">Belum ada kenangan di sini 🤍</p>}
      {shown.map((moment) => (
        <Reveal key={moment.id}>
          <MomentCard moment={moment} isAdmin={isAdmin} />
        </Reveal>
      ))}
      {adding && (
        <Modal title="Tambah Momen Baru" onClose={close}>
          <AddForm done={close} />
        </Modal>
      )}
    </div>
  );
}