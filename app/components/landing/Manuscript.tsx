'use client';

import { useState } from 'react';
import s from '@/app/landing.module.css';

const NOTES = [
  '“Results” is plural, so the verb is too. “Whom” becomes “who”.',
  '“Very significant” needs the test result, so we add it from your analysis.',
  '“Alot of researches” rewritten, with a comma before the year as APA asks.',
];

function Note({ n }: { n: number }) {
  return <sup className={s.noteMark} aria-label={`Note ${n}`}>{n}</sup>;
}

/** The hero demonstration: one paragraph shown with its edits, or as the finished copy. */
export default function Manuscript() {
  const [clean, setClean] = useState(false);

  return (
    <figure className={s.sheetStack}>
      <div className={`${s.sheet} ${clean ? s.clean : ''}`}>
        <div className={s.sheetBar}>
          <span className={s.fileName}>Chapter 4, Results</span>
          <div className={s.toggle} role="group" aria-label="How to show the edit">
            <button type="button" aria-pressed={!clean} onClick={() => setClean(false)}>Tracked changes</button>
            <button type="button" aria-pressed={clean} onClick={() => setClean(true)}>Clean copy</button>
          </div>
        </div>

        <p className={s.manuscript}>
          The results of this study <del>shows</del> <ins>show</ins> that students <del>whom</del> <ins>who</ins> attended weekly tutoring <del>did better, which is very significant</del> <ins className={s.second}>scored higher (M = 77.25 against 69.50), a significant difference, t(14) = 3.14, p = .007</ins>
          <Note n={1} />
          <Note n={2} />. <del>Alot of researches have found similar things (Bello 2021)</del> <ins className={s.third}>Earlier studies report similar findings (Bello, 2021)</ins>
          <Note n={3} />.
        </p>

        <ol className={s.notes}>
          {NOTES.map((text) => <li key={text}>{text}</li>)}
        </ol>
      </div>
      <figcaption className={s.caption}>An illustration of our editing. The text, figures and source are invented.</figcaption>
    </figure>
  );
}
