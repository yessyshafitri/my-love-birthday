"use client";
import { useActionState, useEffect, useState } from "react";
import { saveContent, type FormState } from "@/app/actions";
import type { ContentKey } from "@/lib/defaults";
import { Modal } from "./modal";

export type Field = { name: ContentKey; label: string; value: string; rows?: number };

function EditForm({ fields, done }: { fields: Field[]; done: () => void }) {
  const [state, action, pending] = useActionState<FormState, FormData>(saveContent, {});
  useEffect(() => {
    if (state.ok) done();
  }, [state.ok, done]);
  return (
    <form action={action} className="flex flex-col gap-3">
      {fields.map((f) => (
        <label key={f.name} className="flex flex-col gap-1 text-sm font-semibold">
          {f.label}
          {f.rows ? (
            <textarea name={f.name} rows={f.rows} defaultValue={f.value} required maxLength={5000} className="field font-normal" />
          ) : (
            <input name={f.name} defaultValue={f.value} required maxLength={200} className="field font-normal" />
          )}
        </label>
      ))}
      {state.error && <p role="alert" className="text-sm text-primary">{state.error}</p>}
      <button disabled={pending} className="btn-primary">{pending ? "Menyimpan..." : "Simpan"}</button>
    </form>
  );
}

export function EditContent({ label, fields }: { label: string; fields: Field[] }) {
  const [open, setOpen] = useState(false);
  const [close] = useState(() => () => setOpen(false));
  return (
    <>
      <button type="button" onClick={() => setOpen(true)} className="btn-primary !px-4 !py-1.5 !text-xs">✏️ {label}</button>
      {open && (
        <Modal title={label} onClose={close}>
          <EditForm fields={fields} done={close} />
        </Modal>
      )}
    </>
  );
}
