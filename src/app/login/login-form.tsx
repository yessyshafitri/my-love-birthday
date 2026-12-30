"use client";
import { useActionState, useEffect, useState } from "react";
import { login, type FormState } from "@/app/actions";
import { useMusic } from "@/components/music";
import { Reveal } from "@/components/reveal";

export function LoginForm() {
  const [state, action, pending] = useActionState<FormState, FormData>(login, {});
  const [show, setShow] = useState(false);
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const { unlock, stop } = useMusic();

  useEffect(() => {
    if (state.error) stop();
  }, [state, stop]);

  return (
    <main className="flex min-h-dvh flex-col justify-center bg-soft/60 px-4 py-8">
      <div className="mx-auto flex w-full max-w-sm flex-col gap-6">
        <Reveal className="text-center">
          <div className="mx-auto mb-2 grid size-14 place-items-center rounded-full bg-pink text-2xl">❤️</div>
          <p className="eyebrow">Kejutan Spesial</p>
          <h1 className="title">Masuk ke Halaman Cinta</h1>
          <p className="mt-1 text-muted">Masuk dulu untuk membuka kejutan ulang tahun.</p>
        </Reveal>
        <Reveal delay={150}>
          <form action={action} onSubmit={unlock} className="card flex flex-col gap-4">
            <label className="flex flex-col gap-1 text-sm font-semibold">
              Akun / Email
              <input name="username" value={username} onChange={(e) => setUsername(e.target.value)} required autoCapitalize="none" autoComplete="username" placeholder="Masukkan akun atau email" className="field font-normal" />
            </label>
            <div className="flex flex-col gap-1 text-sm font-semibold">
              <label htmlFor="password">Kata Sandi</label>
              <div className="relative">
                <input id="password" name="password" value={password} onChange={(e) => setPassword(e.target.value)} required type={show ? "text" : "password"} autoComplete="current-password" placeholder="Masukkan kata sandi" className="field pr-12 font-normal" />
                <button type="button" onClick={() => setShow(!show)} aria-label="Tampilkan atau sembunyikan kata sandi" className="absolute inset-y-0 right-0 w-11 cursor-pointer">{show ? "🙈" : "👁️"}</button>
              </div>
            </div>
            {state.error && <p role="alert" className="text-sm text-primary">{state.error}</p>}
            <button disabled={pending} className="btn-primary">{pending ? "Membuka..." : "🔓 Masuk & Putar Musik"}</button>
          </form>
        </Reveal>
      </div>
    </main>
  );
}
