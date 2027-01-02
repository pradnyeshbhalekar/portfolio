import React, { useState } from "react";
import { ChevronDown, ChevronUp } from "lucide-react";

/* A section of the home page as a list: put in order, change, add and remove. `save` gets the whole new list.
   `editor` is the form for one item and calls onSave(item); `name` and `about` say what a row reads. */
export default function ListEditor({ title, one, items, save, name, about, picture, editor, extra, onError }) {
  const [open, setOpen] = useState(null); // { at, item?, mode: edit | delete }, `at` being -1 for a new one
  const [busy, setBusy] = useState(false);

  const Form = editor;

  const change = async (next) => {
    setBusy(true);
    try {
      await save(next);
      setOpen(null);
    } catch (err) {
      onError(err);
    } finally {
      setBusy(false);
    }
  };

  const move = (at, by) => {
    const next = [...items];
    [next[at], next[at + by]] = [next[at + by], next[at]];
    return change(next);
  };
  const put = (item) => change(open.at === -1 ? [item, ...items] : items.map((old, i) => (i === open.at ? item : old)));
  const form = open?.mode === "edit" && <Form key={open.at} item={open.item} busy={busy} onSave={put} onCancel={() => setOpen(null)} onError={onError} />;

  return (
    <section className="mb-12" aria-label={title}>
      <div className="flex items-center justify-between gap-4 mb-4">
        <h2 className="font-minecraft text-indigo-300">{title}</h2>
        <button type="button" className="st-quiet" disabled={busy || Boolean(open)} onClick={() => setOpen({ at: -1, item: {}, mode: "edit" })}>Add {one}</button>
      </div>
      {open?.at === -1 && <div className="st-row mb-3">{form}</div>}
      <ol className="grid gap-3">
        {items.map((item, i) => (
          <li key={`${name(item)}-${i}`} className="st-row">
            {open?.at === i && open.mode === "edit" ? form : (
              <>
                {picture && <img src={picture(item)} alt="" className="st-wide" />}
                <div className="flex-1 min-w-0">
                  <p className="font-semibold break-words">{name(item)}</p>
                  <p className="mt-1 text-sm text-gray-300 line-clamp-2 break-words">{about(item)}</p>
                  <div className="flex flex-wrap gap-2 mt-3">
                    {open?.at === i ? (
                      <>
                        <button type="button" className="st-quiet st-danger" disabled={busy} onClick={() => change(items.filter((_, n) => n !== i))}>Delete for good</button>
                        <button type="button" className="st-quiet" disabled={busy} onClick={() => setOpen(null)}>Cancel</button>
                      </>
                    ) : (
                      <>
                        <button type="button" className="st-quiet" disabled={busy || Boolean(open)} onClick={() => setOpen({ at: i, item, mode: "edit" })}>Edit</button>
                        {extra?.(item, (changed) => setOpen({ at: i, item: changed, mode: "edit" }), busy || Boolean(open))}
                        <button type="button" className="st-quiet" disabled={busy || Boolean(open)} onClick={() => setOpen({ at: i, mode: "delete" })}>Delete</button>
                      </>
                    )}
                  </div>
                </div>
                <div className="flex flex-col gap-2">
                  <button type="button" className="st-quiet" disabled={busy || Boolean(open) || i === 0} aria-label={`Move ${name(item)} up`} onClick={() => move(i, -1)}><ChevronUp size={18} /></button>
                  <button type="button" className="st-quiet" disabled={busy || Boolean(open) || i === items.length - 1} aria-label={`Move ${name(item)} down`} onClick={() => move(i, 1)}><ChevronDown size={18} /></button>
                </div>
              </>
            )}
          </li>
        ))}
      </ol>
      {!items.length && !open && <p className="text-gray-300">Nothing here yet.</p>}
    </section>
  );
}
