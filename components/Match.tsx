'use client';

import Link from 'next/link';
import { useEffect, useRef, useState } from 'react';
import quiz from '@/match.json';
import { T } from '@/lib/i18n';
import { JUDGES } from '@/lib/judges';
import { bestMatch } from '@/lib/match';
import type { Locale } from '@/lib/types';
import Nav from './Nav';
import Traits from './Traits';

const ODDS = quiz.map((q) => q.odds);

export default function Match({ locale }: { locale: Locale }) {
  const t = T[locale];
  const [answers, setAnswers] = useState<number[]>([]);
  const [copied, setCopied] = useState(false);
  const titleRef = useRef<HTMLHeadingElement>(null);
  const moved = useRef(false);
  const step = answers.length;

  // Screen readers and keyboards follow to the next question (not on first load).
  useEffect(() => {
    if (moved.current) titleRef.current?.focus();
  }, [step]);

  function go(next: number[]) {
    moved.current = true;
    setAnswers(next);
  }

  const match = step === quiz.length ? bestMatch(answers, ODDS) : null;
  const judge = match && JUDGES[match.judge];

  async function share() {
    const url = location.origin + t.matchHref;
    const text = t.matchShare(`${judge!.name}, ${judge!.age}`);
    if (navigator.share) {
      try {
        await navigator.share({ title: t.match, text, url });
      } catch {}
      return;
    }
    await navigator.clipboard.writeText(`${text}\n${url}`);
    setCopied(true);
    setTimeout(() => setCopied(false), 1600);
  }

  return (
    <div lang={t.htmlLang}>
      <div className="wrap">
        <Nav locale={locale} path="/match" />
        <main className="quiz">
          {match && judge ? (
            <>
              <p className="muted">{t.matchYou}</p>
              <h1 ref={titleRef} tabIndex={-1}>
                {judge.name}, {judge.age}
              </h1>
              <p className="agreed">{t.matchAgree(match.agree, quiz.length)}</p>
              <Traits judge={judge} t={t} />
              <div className="quiz-btns">
                <button className="pill go" onClick={share}>
                  {copied ? t.copied : t.share}
                </button>
                <button className="pill" onClick={() => go([])}>
                  {t.matchAgain}
                </button>
              </div>
              <Link className="quiz-ask" href={t.home}>
                {t.matchAsk}
              </Link>
            </>
          ) : (
            <>
              <p className="muted">
                {t.match} · {step + 1}/{quiz.length}
              </p>
              <progress max={quiz.length} value={step} aria-hidden />
              <h1 ref={titleRef} tabIndex={-1}>
                {quiz[step][locale][0]}
              </h1>
              <div className="choices" key={step}>
                {quiz[step][locale].slice(1).map((o, i) => (
                  <button key={o} onClick={() => go([...answers, i])}>
                    {o}
                  </button>
                ))}
              </div>
              <div className="quiz-foot">
                {step > 0 && (
                  <button className="pill" onClick={() => go(answers.slice(0, -1))}>
                    {t.matchBack}
                  </button>
                )}
                <span className="muted">{t.matchPrivate}</span>
              </div>
            </>
          )}
        </main>
        <footer>
          <span>{t.footer}</span>
          <Link href={t.termsHref}>{t.terms}</Link>
        </footer>
      </div>
    </div>
  );
}
