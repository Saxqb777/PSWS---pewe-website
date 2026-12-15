"use client";

import { Go } from "@/components/site/go";
import { useEffect, useState } from "react";
import k from "./logistics-kit.module.css";

/**
 * A level's quiz, one question at a time: pick an answer and it says at once
 * whether it is right, and why, with the topic that explains it. The best
 * score is kept on this phone only.
 */

export interface QuizItem {
  q: string;
  options: string[];
  answer: number;
  why: string;
  topic: { n: number; title: string; href: string };
}

export interface QuizWords {
  right: string;
  wrong: string;
  next: string;
  finish: string;
  again: string;
  /** already filled in on the server for every count: [shown, by score] */
  question: string[];
  score: string[];
  best: string[];
  lang: string;
  dir?: "rtl";
}

const LETTERS = ["A", "B", "C", "D"];

export function Quiz({ id, items, words }: { id: string; items: QuizItem[]; words: QuizWords }) {
  const key = `psws-quiz-${id}`;
  const [i, setI] = useState(0);
  const [picked, setPicked] = useState<number | null>(null);
  const [right, setRight] = useState(0);
  const [done, setDone] = useState(false);
  const [best, setBest] = useState<number | null>(null);
  const say = { lang: words.lang, dir: words.dir };

  useEffect(() => {
    try {
      const b = Number(localStorage.getItem(key));
      if (Number.isInteger(b) && b > 0) setBest(Math.min(b, items.length));
    } catch {
      /* nothing kept */
    }
  }, [key, items.length]);

  const item = items[i];
  const pick = (o: number) => {
    if (picked !== null) return;
    setPicked(o);
    if (o === item.answer) setRight((r) => r + 1);
  };
  const next = () => {
    if (i + 1 < items.length) {
      setI(i + 1);
      setPicked(null);
      return;
    }
    setDone(true);
    if (best === null || right > best) {
      setBest(right);
      try {
        localStorage.setItem(key, String(right));
      } catch {
        /* not kept */
      }
    }
  };
  const again = () => {
    setI(0);
    setPicked(null);
    setRight(0);
    setDone(false);
  };

  if (done)
    return (
      <div className={k.quiz} aria-live="polite">
        <p className={k.score} dir="ltr">
          {right}/{items.length}
        </p>
        <p className={k.prose} {...say}>
          {words.score[right]}
        </p>
        {best !== null && (
          <p className={k.hint} style={{ marginTop: 6 }} {...say}>
            {words.best[best]}
          </p>
        )}
        <div className={k.docActions}>
          <button type="button" className={k.btn} onClick={again} {...say}>
            {words.again}
          </button>
        </div>
      </div>
    );

  return (
    <div className={k.quiz}>
      <div className={k.quizTop} {...say}>
        <span>{words.question[i]}</span>
        {best !== null && <span>{words.best[best]}</span>}
      </div>
      <div className={k.bar} aria-hidden="true">
        <span style={{ width: `${((i + (picked !== null ? 1 : 0)) / items.length) * 100}%` }} />
      </div>
      <p className={k.q} lang="en" dir="ltr">
        {item.q}
      </p>
      <ul className={k.options} lang="en" dir="ltr">
        {item.options.map((o, n) => (
          <li key={n}>
            <button
              type="button"
              className={k.option}
              onClick={() => pick(n)}
              disabled={picked !== null}
              aria-pressed={picked === n}
              data-state={picked === null ? undefined : n === item.answer ? "right" : n === picked ? "wrong" : undefined}
            >
              <b>{LETTERS[n]}</b>
              <span>{o}</span>
            </button>
          </li>
        ))}
      </ul>
      {picked !== null && (
        <div className={k.verdict} aria-live="polite">
          <b {...say}>{picked === item.answer ? words.right : `${words.wrong} ${LETTERS[item.answer]}`}</b>
          <p lang="en" dir="ltr">
            {item.why}{" "}
            <Go href={item.topic.href}>
              {item.topic.n}. {item.topic.title}
            </Go>
          </p>
        </div>
      )}
      {picked !== null && (
        <div className={k.docActions}>
          <button type="button" className={k.btn} onClick={next} {...say}>
            {i + 1 < items.length ? words.next : words.finish}
          </button>
        </div>
      )}
    </div>
  );
}
