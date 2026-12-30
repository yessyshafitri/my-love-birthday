"use client";
import { createContext, useCallback, useContext, useRef, useState } from "react";
import { DEFAULT_SONG } from "@/lib/defaults";

type Music = {
  playing: boolean;
  unlock: () => void;
  stop: () => void;
  start: (src: string) => Promise<void>;
  toggle: () => void;
};

const MusicContext = createContext<Music | null>(null);
export const useMusic = () => useContext(MusicContext)!;

// Satu elemen <audio> di layout, jadi lagu tidak terputus saat pindah dari login ke halaman utama.
export function MusicProvider({ children }: { children: React.ReactNode }) {
  const ref = useRef<HTMLAudioElement>(null);
  const current = useRef("");
  const [playing, setPlaying] = useState(false);

  // Dipanggil saat tombol Masuk diklik: browser hanya mengizinkan suara setelah ada sentuhan.
  const unlock = useCallback(() => {
    const audio = ref.current!;
    if (!audio.getAttribute("src")) audio.src = DEFAULT_SONG;
    audio.muted = true;
    audio.play().catch(() => {});
  }, []);

  const stop = useCallback(() => ref.current?.pause(), []);

  const start = useCallback(async (src: string) => {
    const audio = ref.current!;
    // Link bertanda tangan berubah tiap render; bandingkan tanpa token agar lagu tidak mengulang.
    const key = src.split("?")[0]!;
    if (current.current !== key) {
      current.current = key;
      audio.src = src;
    }
    audio.muted = false;
    await audio.play();
  }, []);

  const toggle = useCallback(() => {
    const audio = ref.current!;
    audio.muted = false;
    if (audio.paused) audio.play().catch(() => {});
    else audio.pause();
  }, []);

  return (
    <MusicContext.Provider value={{ playing, unlock, stop, start, toggle }}>
      {children}
      <audio ref={ref} loop preload="none" onPlay={() => setPlaying(true)} onPause={() => setPlaying(false)} />
    </MusicContext.Provider>
  );
}
