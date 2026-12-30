"use client";
import { useState } from "react";
import { Bouquet, Envelope, GiftBox } from "./art";

// Tombol bergambar -> animasi buka -> tampilkan isi
function useOpening() {
  const [state, setState] = useState<"closed" | "opening" | "open">("closed");
  return {
    state,
    open: () => {
      setState("opening");
      setTimeout(() => setState("open"), 700);
    },
    close: () => setState("closed"),
  };
}

export function LetterSurprise({ title, body, signature }: { title: string; body: string; signature: string }) {
  const { state, open, close } = useOpening();
  if (state !== "open")
    return (
      <button type="button" onClick={open} disabled={state === "opening"} aria-label="Buka amplop surat" className="card flex w-full cursor-pointer flex-col items-center gap-4 !bg-soft">
        <span className={`flex w-full justify-center pt-4 ${state === "opening" ? "is-opening" : "wiggle"}`}><Envelope /></span>
        <span className="btn-primary">💌 Buka Amplop Surat</span>
      </button>
    );
  return (
    <article className="card pop-in w-full !bg-soft text-left">
      <header className="flex items-start justify-between gap-2 border-b border-line pb-3">
        <h3 className="font-display text-2xl font-semibold break-words">{title}</h3>
        <button type="button" onClick={close} aria-label="Tutup surat" className="grid size-9 shrink-0 place-items-center rounded-full bg-surface">✕</button>
      </header>
      <p className="py-4 leading-7 break-words whitespace-pre-line">{body}</p>
      <p className="border-t border-line pt-3 text-right font-display text-xl text-deep italic">{signature}</p>
    </article>
  );
}

export function GiftSurprise({ message }: { message: string }) {
  const { state, open, close } = useOpening();
  if (state !== "open")
    return (
      <button type="button" onClick={open} disabled={state === "opening"} aria-label="Buka kotak kado" className="card flex w-full cursor-pointer flex-col items-center gap-4">
        <span className={`flex w-full justify-center pt-8 ${state === "opening" ? "is-opening" : "wiggle"}`}><GiftBox /></span>
        <span className="btn-primary">🎁 Klik Kotak Kado</span>
      </button>
    );
  return (
    <div className="flex w-full flex-col gap-4">
      <article className="card pop-in">
        <h3 className="font-display text-xl font-semibold">Kartu Ucapan Kecil 💌</h3>
        <p className="mt-3 break-words whitespace-pre-line italic leading-7">“{message}”</p>
      </article>
      <div className="card pop-in !bg-soft" style={{ animationDelay: "0.25s" }}>
        <Bouquet />
        <p className="mt-2 text-sm font-semibold text-deep">Buket mawar untukmu 🌹</p>
      </div>
      <button type="button" onClick={close} className="btn-soft self-center">Tutup Kado</button>
    </div>
  );
}
