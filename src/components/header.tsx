"use client";
import { useRef } from "react";
import { logout } from "@/app/actions";

const LINKS = [["special-letter", "Special Letter"], ["kotak-kado", "Kotak Kado"], ["our-moment", "Our Moment"]] as const;

export function Header({ isAdmin }: { isAdmin: boolean }) {
  const drawer = useRef<HTMLDialogElement>(null);
  return (
    <header className="sticky top-0 z-30 border-b border-line bg-surface">
      <div className="mx-auto flex max-w-md items-center justify-between px-4 py-2">
        <a href="#ucapan-singkat" className="font-display text-xl font-semibold">❤️ Untuk Kamu</a>
        <div className="flex items-center gap-2">
          {isAdmin && <span className="rounded-full bg-pink px-3 py-1 text-xs font-semibold">Mode Admin</span>}
          <button type="button" onClick={() => drawer.current?.showModal()} aria-label="Buka menu" className="grid size-9 cursor-pointer place-items-center rounded-full bg-soft">☰</button>
        </div>
      </div>
      <nav aria-label="Menu utama" className="mx-auto flex max-w-md justify-between gap-1 px-4 pb-2">
        {LINKS.map(([id, label]) => (
          <a key={id} href={`#${id}`} className="rounded-full bg-soft px-3 py-1 text-xs font-semibold hover:bg-pink">{label}</a>
        ))}
      </nav>
      <dialog ref={drawer} className="!mr-0 !ml-auto h-dvh max-h-dvh w-64 border-l border-line bg-surface p-5 text-ink">
        <div className="mb-4 flex items-center justify-between">
          <h2 className="font-display text-xl font-semibold">Menu</h2>
          <button type="button" onClick={() => drawer.current?.close()} aria-label="Tutup menu" className="grid size-9 place-items-center rounded-full bg-soft">✕</button>
        </div>
        <nav className="flex flex-col gap-1">
          {[["ucapan-singkat", "Ucapan Singkat"] as const, ...LINKS].map(([id, label]) => (
            <a key={id} href={`#${id}`} onClick={() => drawer.current?.close()} className="rounded-lg px-3 py-2 font-semibold hover:bg-soft">{label}</a>
          ))}
          <form action={logout}>
            <button className="w-full cursor-pointer rounded-lg px-3 py-2 text-left font-semibold text-deep hover:bg-soft">Keluar / Ganti Akun</button>
          </form>
        </nav>
      </dialog>
    </header>
  );
}
