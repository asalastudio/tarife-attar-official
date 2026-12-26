'use client';

import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { ArrowLeft, ArrowRight } from '@phosphor-icons/react';
import { GlobalFooter } from '@/components/navigation';
import { scoreTerritory, type TerritoryId } from '@/lib/quiz/scoring';
import { questions, territories, recommendations } from '@/lib/quiz/guide';
import { journeys, Photograph } from './Photograph';
import styles from './quiz.module.css';

function Guide({ firstName, territory }: { firstName: string; territory: TerritoryId }) {
  const [status, setStatus] = useState<'idle' | 'sending' | 'saved' | 'error'>('idle');
  const [marketingConsent, setMarketingConsent] = useState(false);
  const name = territories[territory].name;

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (status === 'sending') return;
    const email = String(new FormData(event.currentTarget).get('email')).trim();
    setStatus('sending');
    try {
      const response = await fetch('/api/subscribe', {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email, firstName: firstName.trim() || undefined, source: 'quiz',
          territory: territory.toLowerCase(), marketingConsent,
        }),
      });
      if (!response.ok) throw new Error('Guide request failed');
      setStatus('saved');
    } catch {
      setStatus('error');
    }
  }

  return (
    <section className={styles.guide} aria-labelledby="guide-title">
      <h2 id="guide-title">The {name} guide</h2>
      {status === 'saved' ? <p role="status">Check your inbox for the {name} guide.</p> :
        <form onSubmit={submit}>
          <label htmlFor="guide-email">Email me the guide and fragrance recommendations</label>
          <div className={styles.email}>
            <input type="email" id="guide-email" name="email" autoComplete="email" required placeholder="Email address" />
            <button disabled={status === 'sending'}>{status === 'sending' ? 'Sending…' : 'Send guide'}</button>
          </div>
          <label className={styles.consent}>
            <input type="checkbox" checked={marketingConsent} onChange={e => setMarketingConsent(e.target.checked)} />
            Also send me occasional news and offers from Tarifé Attär.
          </label>
          {status === 'error' && <p role="alert">We couldn’t send the guide. Please try again.</p>}
        </form>
      }
    </section>
  );
}

export function TerritoryQuizClient({ available }: { available: string[] }) {
  const [step, setStep] = useState(-1);
  const [answers, setAnswers] = useState<TerritoryId[]>([]);
  const [firstName, setFirstName] = useState('');
  const heading = useRef<HTMLHeadingElement>(null);
  const lastStep = useRef(step);
  const lastTap = useRef(0);
  const complete = step === questions.length;
  const question = questions[step];
  const result = complete ? scoreTerritory(answers.map(id => [id])) : null;
  const match = result && territories[result];
  const scene = match ? match.image : step < 0 ? 'havana' : step === 0 ? 'beirut'
    : journeys[answers[step - 1]][step - 1];

  useEffect(() => {
    if (lastStep.current === step) return;
    lastStep.current = step;
    heading.current?.focus({ preventScroll: true });
    window.scrollTo({ top: 0, behavior: 'instant' });
  }, [step]);

  function answer(id: TerritoryId) {
    const now = performance.now();
    if (now - lastTap.current < 300) return;
    lastTap.current = now;
    setAnswers([...answers.slice(0, step), id]);
    setStep(step + 1);
  }

  function reset() {
    setAnswers([]);
    setFirstName('');
    setStep(-1);
  }

  return (
    <div className={styles.finder}>
      <main id="main-content" tabIndex={-1}>
        <div className={styles.spread}>
          <Photograph scene={scene} />
          <div key={step} className={styles.copy}>
            {step < 0 ? (
              <form onSubmit={e => { e.preventDefault(); setStep(0); }}>
                <p className={styles.label}>Fragrance finder &nbsp; / &nbsp; Five questions</p>
                <h1 tabIndex={-1} ref={heading}>Which oil should you try first?</h1>
                <p>Choose the places and scents you like. We’ll suggest a fragrance family and oils to try on your skin.</p>
                <label className={styles.name}>First name <span>(optional)</span>
                  <input autoComplete="given-name" maxLength={50} value={firstName}
                    onChange={event => setFirstName(event.target.value)} />
                </label>
                <button className={styles.start}>Start the quiz <ArrowRight aria-hidden size={20} /></button>
              </form>
            ) : match && result ? (
              <>
                <p className={styles.label}>{firstName.trim() ? `${firstName.trim()}, your territory` : 'Your territory'}</p>
                <h1 tabIndex={-1} ref={heading} className={styles.title}>{match.name}</h1>
                <p>{match.text}</p>
                <div className={styles.oils}>
                  {recommendations(result, available).map(([slug, title, notes]) =>
                    <Link key={slug} href={`/product/${slug}`} prefetch={false}>
                      <span>{title}<small>{notes}</small></span><ArrowRight aria-hidden size={20} />
                    </Link>
                  )}
                </div>
                <div className={styles.links}>
                  <Link href={`/atlas?territory=${result.toLowerCase()}`}>Explore {match.name}</Link>
                  <button onClick={reset}>Retake quiz</button>
                </div>
              </>
            ) : (
              <>
                <div className={styles.tools}>
                  <button onClick={() => { lastTap.current = 0; setStep(step - 1); }}>
                    <ArrowLeft aria-hidden size={17} /> Back
                  </button>
                  <span className={styles.label}>Question {step + 1} of {questions.length}</span>
                </div>
                <h1 ref={heading} tabIndex={-1} className={styles.question}>{question.prompt}</h1>
                <div className={styles.options}>
                  {question.options.map(([label, id]) => (
                    <button key={id} onClick={() => answer(id)} aria-pressed={answers[step] === id}>
                      {label}<ArrowRight aria-hidden size={18} />
                    </button>
                  ))}
                </div>
              </>
            )}
          </div>
        </div>
        {result && <Guide firstName={firstName} territory={result} />}
      </main>
      {complete && <GlobalFooter hideQuiz />}
    </div>
  );
}
