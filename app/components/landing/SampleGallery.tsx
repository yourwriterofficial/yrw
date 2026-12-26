'use client';

import { useRef, useState } from 'react';
import { SAMPLES } from './SamplePages';
import s from './samples.module.css';

/** Miniature pages of the kinds of writing we do. Each opens large enough to read. */
export default function SampleGallery() {
  const dialog = useRef<HTMLDialogElement>(null);
  const [index, setIndex] = useState<number | null>(null);
  const current = index === null ? null : SAMPLES[index];

  const open = (i: number) => {
    setIndex(i);
    dialog.current?.showModal();
    dialog.current?.scrollTo(0, 0);
  };

  return (
    <>
      <ul className={s.grid}>
        {SAMPLES.map((x, i) => (
          <li key={x.name}>
            <div className={s.thumb}>
              <div className={s.page} aria-hidden="true">{x.page}</div>
              <button type="button" className={s.open} onClick={() => open(i)} aria-label={`Read the sample: ${x.name}`} />
            </div>
            <p className={s.name}>{x.name}</p>
            <p className={s.note}>{x.note}</p>
          </li>
        ))}
      </ul>

      <dialog ref={dialog} className={s.dialog} aria-label={current ? current.name : 'Sample'} onClose={() => setIndex(null)}
        onClick={(e) => { if (e.target === e.currentTarget) e.currentTarget.close(); }}>
        {current && (
          <div className={s.viewer}>
            <div className={s.viewerBar}>
              <p>{current.name}</p>
              <button type="button" onClick={() => dialog.current?.close()}>Close</button>
            </div>
            <div className={`${s.page} ${s.reading}`}>{current.page}</div>
          </div>
        )}
      </dialog>
    </>
  );
}
