import {useMemo, useRef, useState, type DragEvent, type FormEvent} from 'react';
import {NanoChip, NetworkChip} from '../components/Chips';
import {Icon} from '../components/Icon';
import {Thumb} from '../components/Thumb';
import {VERIFIED} from '../data/catalog';
import type {Figure, Subject} from '../data/types';
import {buildFigure, BuildRefused, type BuildStep} from '../lib/build';
import {importPdfFile} from '../lib/pdf';
import {removePdfDoc, useAllNotes, usePdfDocs} from '../lib/pdfStore';
import {removeFigure, saveFigure, useQuizResults, useUserFigures, type QuizResult} from '../lib/store';
import {formatScore} from '../components/Quiz';

const SUGGESTIONS = [
  'Ammonia molecule and its lone pair',
  'Diamond crystal structure',
  'Carbon dioxide: why it is linear',
  'Magnetic field around a bar magnet',
];

const STEPS: {key: BuildStep | 'save'; label: string}[] = [
  {key: 'plan', label: 'Lesson plan: parts, notes, facts'},
  {key: 'scene', label: 'Writing the 3D scene'},
  {key: 'check', label: 'Checking geometry, repairing once if needed'},
];

type Build = {topic: string; step: BuildStep} | null;

const SUBJECTS: Subject[] = ['Chemistry', 'Biology', 'Physics', 'Earth science', 'Engineering', 'Math'];

export function Library({go}: {go(to: string): void}) {
  const mine = useUserFigures();
  const docs = usePdfDocs();
  const allNotes = useAllNotes();
  const results = useQuizResults();
  const [topic, setTopic] = useState('');
  const [build, setBuild] = useState<Build>(null);
  const [error, setError] = useState<{kind: 'input' | 'refused' | 'failed'; message: string} | null>(null);
  const [subjectFilter, setSubjectFilter] = useState<Subject | 'All'>('All');
  const [query, setQuery] = useState('');

  const subjectCounts = useMemo(() => {
    const counts: Record<string, number> = {All: VERIFIED.length};
    for (const s of SUBJECTS) counts[s] = 0;
    for (const f of VERIFIED) counts[f.subject] = (counts[f.subject] ?? 0) + 1;
    return counts;
  }, []);

  const filteredVerified = useMemo(() => {
    const q = query.trim().toLowerCase();
    return VERIFIED.filter((f) => {
      if (subjectFilter !== 'All' && f.subject !== subjectFilter) return false;
      if (!q) return true;
      return (
        f.title.toLowerCase().includes(q) ||
        f.caption.toLowerCase().includes(q) ||
        f.subject.toLowerCase().includes(q) ||
        f.parts.some((p) => p.name.toLowerCase().includes(q))
      );
    });
  }, [subjectFilter, query]);

  const [pdfBusy, setPdfBusy] = useState(false);
  const [pdfError, setPdfError] = useState<string | null>(null);
  const [dragOver, setDragOver] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const noteCounts = useMemo(() => {
    const map = new Map<string, number>();
    for (const n of allNotes) map.set(n.docId, (map.get(n.docId) ?? 0) + 1);
    return map;
  }, [allNotes]);

  async function handlePdfFile(file: File | undefined) {
    if (!file || pdfBusy) return;
    setPdfError(null);
    setPdfBusy(true);
    try {
      const doc = await importPdfFile(file);
      go(`/doc/${doc.id}`);
    } catch (err) {
      setPdfError(err instanceof Error ? err.message : String(err));
    } finally {
      setPdfBusy(false);
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  }

  function onDropPdf(e: DragEvent<HTMLDivElement>) {
    e.preventDefault();
    setDragOver(false);
    const file = e.dataTransfer.files?.[0];
    void handlePdfFile(file);
  }

  async function onBuild(e: FormEvent) {
    e.preventDefault();
    const text = topic.trim();
    if (!text) {
      setError({kind: 'input', message: 'Describe what you want to see first.'});
      return;
    }
    if (build) return;
    setError(null);
    setBuild({topic: text, step: 'plan'});
    try {
      const figure = await buildFigure(text, (step) => setBuild({topic: text, step}));
      saveFigure(figure);
      setTopic('');
      go(`/fig/${figure.id}`);
    } catch (err) {
      const message = err instanceof Error ? err.message : String(err);
      setError({kind: err instanceof BuildRefused ? 'refused' : 'failed', message});
    } finally {
      setBuild(null);
    }
  }

  const stepIndex = build ? (build.step === 'repair' ? 2 : STEPS.findIndex((s) => s.key === build.step)) : -1;

  return (
    <div className="app">
      <header className="topbar">
        <div className="topbar__left">
          <a href="#/" className="wordmark">
            Concio
          </a>
        </div>
        <div className="topbar__right">
          <NetworkChip />
          <NanoChip />
        </div>
      </header>

      <main className="library">
        <div className="library__main">
          <section aria-labelledby="ask-title" className="ask-hero">
            <h1 id="ask-title" className="hero-title">
              What do you want to see?
            </h1>
            <form className="ask-box" onSubmit={onBuild} noValidate>
              <label htmlFor="topic" className="ask-box__label">
                Describe a STEM concept with a shape
              </label>
              <textarea
                id="topic"
                rows={2}
                value={topic}
                placeholder="How does a p orbital differ from an s orbital?"
                onChange={(e) => {
                  setTopic(e.target.value);
                  if (error?.kind === 'input') setError(null);
                }}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' && !e.shiftKey) {
                    e.preventDefault();
                    e.currentTarget.form?.requestSubmit();
                  }
                }}
                aria-invalid={error?.kind === 'input' ? true : undefined}
                aria-describedby={error ? 'build-error' : 'build-note'}
                disabled={!!build}
              />
              <div className="ask-box__row">
                <div className="suggestions" aria-label="Suggestions">
                  {SUGGESTIONS.map((s) => (
                    <button key={s} type="button" className="suggestion" onClick={() => setTopic(s)} disabled={!!build}>
                      {s}
                    </button>
                  ))}
                </div>
                <button type="submit" className="btn btn--primary" disabled={!!build}>
                  {build ? 'Building…' : 'Build figure'}
                  <Icon name="arrowRight" />
                </button>
              </div>
            </form>
            {error ? (
              <p id="build-error" role="alert" className={`build-error build-error--${error.kind}`}>
                {error.kind === 'refused' ? <strong>Can’t build that one. </strong> : null}
                {error.kind === 'failed' ? <strong>The build didn’t finish. </strong> : null}
                {error.message}
              </p>
            ) : (
              <p id="build-note" className="caption">
                Figures are built once in the cloud with Gemini, checked for broken geometry, then saved so you can study them
                offline.
              </p>
            )}
          </section>

          <section aria-labelledby="verified-title" className="shelf">
            <div className="shelf__head">
              <h2 id="verified-title">Verified figures</h2>
              <span className="mono caption">Checked by a person · ships with the app</span>
            </div>
            <div className="shelf__controls">
              <div className="subject-filters" role="group" aria-label="Filter by subject">
                {(['All', ...SUBJECTS] as const).map((s) => (
                  <button
                    key={s}
                    type="button"
                    className="filter-pill"
                    aria-pressed={subjectFilter === s}
                    onClick={() => setSubjectFilter(s)}
                  >
                    <span>{s}</span>
                    <span className="filter-pill__count">{subjectCounts[s] ?? 0}</span>
                  </button>
                ))}
              </div>
              <search className="shelf__search">
                <label htmlFor="figure-search" className="sr-only">
                  Filter verified figures
                </label>
                <input
                  id="figure-search"
                  type="search"
                  value={query}
                  placeholder="Filter figures…"
                  onChange={(e) => setQuery(e.target.value)}
                />
              </search>
            </div>
            {filteredVerified.length === 0 ? (
              <div className="shelf__empty">
                <p className="muted" style={{margin: 0}}>
                  No figures match that filter.
                </p>
                <button
                  type="button"
                  className="btn btn--secondary"
                  onClick={() => {
                    setSubjectFilter('All');
                    setQuery('');
                  }}
                >
                  Reset filter
                </button>
              </div>
            ) : (
              <ul className="plates">
                {filteredVerified.map((f) => (
                  <li key={f.id}>
                    <PlateCard figure={f} result={results[f.id]} />
                  </li>
                ))}
              </ul>
            )}
          </section>
        </div>

        <aside className="library__aside" aria-label="Your study">
          {build && (
            <section className="panel" aria-live="polite" aria-labelledby="building-title">
              <div className="panel__head">
                <h2 id="building-title">Building now</h2>
                <span className="chip chip--cloud">
                  <Icon name="cloud" size={14} />
                  Cloud · Gemini
                </span>
              </div>
              <strong>{build.topic}</strong>
              <ol className="steps">
                {STEPS.map((s, i) => (
                  <li key={s.key} className={i < stepIndex ? 'is-done' : i === stepIndex ? 'is-active' : ''}>
                    {i < stepIndex ? (
                      <span className="steps__icon steps__icon--done" role="img" aria-label="Done">
                        <Icon name="check" size={16} strokeWidth={2.4} />
                      </span>
                    ) : (
                      <span className={`steps__icon ${i === stepIndex ? 'steps__icon--active' : ''}`} aria-hidden="true" />
                    )}
                    {i === 2 && build.step === 'repair' ? 'Repairing the scene' : s.label}
                  </li>
                ))}
              </ol>
            </section>
          )}

          <section aria-labelledby="pdfs-title" className="yours">
            <div className="shelf__head">
              <h2 id="pdfs-title">Your PDFs</h2>
              {docs.length > 0 && <span className="mono caption">{docs.length}</span>}
            </div>
            <div
              className={`pdf-drop ${dragOver ? 'is-drag' : ''}`}
              onDragOver={(e) => {
                e.preventDefault();
                setDragOver(true);
              }}
              onDragLeave={() => setDragOver(false)}
              onDrop={onDropPdf}
            >
              <input
                ref={fileInputRef}
                id="pdf-upload"
                type="file"
                accept="application/pdf,.pdf"
                className="sr-only"
                disabled={pdfBusy}
                onChange={(e) => void handlePdfFile(e.target.files?.[0])}
              />
              <label htmlFor="pdf-upload" className="btn btn--secondary pdf-drop__btn">
                <Icon name="upload" size={16} />
                {pdfBusy ? 'Reading PDF…' : 'Upload PDF'}
              </label>
              <span className="caption">Drop a textbook chapter or paper to highlight and grill with AI.</span>
            </div>
            {pdfError && (
              <p className="build-error build-error--input" role="alert">
                {pdfError}
              </p>
            )}
            {docs.length > 0 && (
              <ul className="yours__list">
                {docs.map((d) => {
                  const count = noteCounts.get(d.id) ?? 0;
                  return (
                    <li key={d.id} className="yours__item yours__item--pdf">
                      <a href={`#/doc/${d.id}`} className="yours__link">
                        <span className="yours__thumb">
                          {d.thumbnail ? (
                            <img src={d.thumbnail} alt="" className="thumb__img" />
                          ) : (
                            <span className="thumb__empty">
                              <Icon name="fileText" size={22} />
                            </span>
                          )}
                        </span>
                        <span className="yours__text">
                          <strong>{d.title}</strong>
                          <span className="mono caption">
                            {d.pageCount} {d.pageCount === 1 ? 'page' : 'pages'} · {count}{' '}
                            {count === 1 ? 'note' : 'notes'}
                          </span>
                        </span>
                      </a>
                      <button
                        type="button"
                        className="icon-btn icon-btn--sm"
                        aria-label={`Remove ${d.title}`}
                        onClick={() => {
                          if (window.confirm(`Remove “${d.title}” and its ${count} notes?`)) removePdfDoc(d.id);
                        }}
                      >
                        <Icon name="trash" size={16} />
                      </button>
                    </li>
                  );
                })}
              </ul>
            )}
          </section>

          <section aria-labelledby="yours-title" className="yours">
            <div className="shelf__head">
              <h2 id="yours-title">Your figures</h2>
              {mine.length > 0 && <span className="mono caption">{mine.length}</span>}
            </div>
            {mine.length === 0 ? (
              <p className="caption">Figures you build appear here. Try one of the suggestions.</p>
            ) : (
              <ul className="yours__list">
                {mine.map((f) => (
                  <li key={f.id} className="yours__item">
                    <a href={`#/fig/${f.id}`} className="yours__link">
                      <span className="yours__thumb">
                        <Thumb figure={f} />
                      </span>
                      <span className="yours__text">
                        <strong>{f.title}</strong>
                        <span className="mono caption">
                          {f.subject} · {results[f.id] ? `quiz ${formatScore(results[f.id].score)}/${results[f.id].total}` : `${f.parts.length} parts`} · not reviewed
                        </span>
                      </span>
                    </a>
                    <button
                      type="button"
                      className="icon-btn icon-btn--sm"
                      aria-label={`Remove ${f.title}`}
                      onClick={() => {
                        if (window.confirm(`Remove “${f.title}” from your figures?`)) removeFigure(f.id);
                      }}
                    >
                      <Icon name="trash" size={16} />
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </section>
        </aside>
      </main>
    </div>
  );
}

function PlateCard({figure, result}: {figure: Figure; result?: QuizResult}) {
  return (
    <a href={`#/fig/${figure.id}`} className="plate">
      <span className="plate__art">
        <Thumb figure={figure} />
      </span>
      <span className="plate__body">
        <span className="mono plate__fig">
          FIG. {String(figure.number).padStart(2, '0')} · {figure.subject.toUpperCase()}
        </span>
        <strong className="plate__title">{figure.title}</strong>
        <span className="plate__meta">
          {figure.parts.length} parts · {figure.questions?.length ?? 0} questions
          {result && (
            <span className="plate__score">
              {' '}
              · last quiz {formatScore(result.score)}/{result.total}
            </span>
          )}
        </span>
      </span>
    </a>
  );
}
