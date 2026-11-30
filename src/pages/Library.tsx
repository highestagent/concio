import {useMemo, useRef, useState, type DragEvent, type FormEvent} from 'react';
import {AccountMenu} from '../components/AccountMenu';
import {NanoChip, NetworkChip} from '../components/Chips';
import {ConfirmDialog} from '../components/ConfirmDialog';
import {Icon} from '../components/Icon';
import {formatScore} from '../components/Quiz';
import {Thumb} from '../components/Thumb';
import {VERIFIED} from '../data/catalog';
import type {Figure, PdfDoc, Subject} from '../data/types';
import {buildFigure, BuildRefused, type BuildStep} from '../lib/build';
import {importPdfFile} from '../lib/pdf';
import {removePdfDoc, useAllNotes, usePdfDocs} from '../lib/pdfStore';
import {removeFigure, saveFigure, useQuizResults, useUserFigures, type QuizResult} from '../lib/store';
import {createLibraryTools, useWebMcpTools, webMcpFormAttrs, webMcpParamAttrs} from '../lib/webmcp';

const SUGGESTIONS = [
  {label: 'Ammonia lone pair', prompt: 'Ammonia molecule and its lone pair'},
  {label: 'Diamond lattice', prompt: 'Diamond crystal structure'},
  {label: 'Bar magnet field', prompt: 'Magnetic field around a bar magnet'},
];

const STEPS: {key: BuildStep | 'save'; label: string}[] = [
  {key: 'plan', label: 'Lesson plan: parts, notes, facts'},
  {key: 'scene', label: 'Writing the 3D scene'},
  {key: 'check', label: 'Checking geometry, repairing once if needed'},
];

type Build = {topic: string; step: BuildStep} | null;

const SUBJECTS: Subject[] = ['Chemistry', 'Biology', 'Physics', 'Earth science', 'Engineering', 'Math'];
const FEATURED_IDS = ['human-heart', 'human-brain', 'human-eye'];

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

  const [pdfBusy, setPdfBusy] = useState(false);
  const [pdfError, setPdfError] = useState<string | null>(null);
  const [dragOver, setDragOver] = useState(false);
  const [pendingDelete, setPendingDelete] = useState<
    | {kind: 'pdf'; doc: PdfDoc; noteCount: number}
    | {kind: 'figure'; figure: Figure}
    | null
  >(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const subjectCounts = useMemo(() => {
    const counts: Record<string, number> = {All: VERIFIED.length};
    for (const s of SUBJECTS) counts[s] = 0;
    for (const f of VERIFIED) counts[f.subject] = (counts[f.subject] ?? 0) + 1;
    return counts;
  }, []);

  const featuredFigures = useMemo(
    () => FEATURED_IDS.map((id) => VERIFIED.find((f) => f.id === id)).filter((f): f is Figure => Boolean(f)),
    [],
  );

  const trimmedQuery = query.trim().toLowerCase();
  const isUnfilteredAll = subjectFilter === 'All' && trimmedQuery === '';

  const filteredVerified = useMemo(() => {
    return VERIFIED.filter((f) => {
      if (subjectFilter !== 'All' && f.subject !== subjectFilter) return false;
      if (!trimmedQuery) return true;
      return (
        f.title.toLowerCase().includes(trimmedQuery) ||
        f.caption.toLowerCase().includes(trimmedQuery) ||
        f.subject.toLowerCase().includes(trimmedQuery) ||
        f.parts.some((p) => p.name.toLowerCase().includes(trimmedQuery))
      );
    });
  }, [subjectFilter, trimmedQuery]);

  const chapters = useMemo(() => {
    return SUBJECTS.map((subject, idx) => ({
      index: idx + 1,
      subject,
      figures: VERIFIED.filter((f) => f.subject === subject),
    })).filter((c) => c.figures.length > 0);
  }, []);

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

  function onDropPdf(e: DragEvent<HTMLElement>) {
    e.preventDefault();
    setDragOver(false);
    const file = e.dataTransfer.files?.[0];
    void handlePdfFile(file);
  }

  async function buildFromTopic(text: string): Promise<Figure> {
    setError(null);
    setBuild({topic: text, step: 'plan'});
    try {
      const figure = await buildFigure(text, (step) => setBuild({topic: text, step}));
      saveFigure(figure);
      setTopic('');
      go(`/fig/${figure.id}`);
      return figure;
    } catch (err) {
      const message = err instanceof Error ? err.message : String(err);
      setError({kind: err instanceof BuildRefused ? 'refused' : 'failed', message});
      throw err;
    } finally {
      setBuild(null);
    }
  }

  async function onBuild(e: FormEvent) {
    e.preventDefault();
    const text = topic.trim();
    if (!text) {
      setError({kind: 'input', message: 'Describe what you want to see first.'});
      return;
    }
    if (build) return;
    await buildFromTopic(text).catch(() => {});
  }

  useWebMcpTools(
    createLibraryTools({
      userFigures: mine,
      docs,
      notes: allNotes,
      quizResults: results,
      go,
      setFilter: (subj, q) => {
        setSubjectFilter(subj);
        setQuery(q);
      },
      buildNewFigure: buildFromTopic,
    }),
  );

  const stepIndex = build ? (build.step === 'repair' ? 2 : STEPS.findIndex((s) => s.key === build.step)) : -1;
  const hasSavedItems = docs.length > 0 || mine.length > 0;

  return (
    <div className="app">
      <header className="topbar topbar--atlas">
        <div className="topbar__inner">
          <div className="topbar__left">
            <a href="#/library" className="wordmark">
              Concio
            </a>
            <span className="divider-v" aria-hidden="true" />
            <span className="mono caption topbar__tag">Interactive 3D STEM Atlas</span>
          </div>
          <div className="topbar__right">
            <NetworkChip />
            <NanoChip />
            <AccountMenu />
          </div>
        </div>
      </header>

      <main className="library">
        {/* Intro Header */}
        <div className="atlas-intro">
          <div className="atlas-intro__copy">
            <span className="mono atlas-intro__eyebrow">
              {VERIFIED.length} VERIFIED PLATES · HYBRID ON-DEVICE &amp; CLOUD AI
            </span>
            <h1 id="ask-title" className="atlas-title">
              What do you want to see?
            </h1>
          </div>
          <p className="atlas-intro__sub muted">
            Take apart 3D models, build new figures with Gemini, or drop a textbook PDF to highlight passages and get
            quizzed.
          </p>
        </div>

        {/* Band 1: Equal-Height Dual Workbench */}
        <section aria-labelledby="ask-title" className="workbench">
          <form
            className="bench-composer"
            onSubmit={onBuild}
            noValidate
            {...webMcpFormAttrs(
              'build_3d_figure',
              'Generates a new interactive 3D STEM figure, checked notes, and 5-question quiz from a topic prompt.',
            )}
          >
            <div className="workbench__head">
              <label htmlFor="topic" className="mono workbench__eyebrow">
                01 · BUILD A 3D FIGURE
              </label>
              <span className="mono caption">Built once in cloud · saved offline</span>
            </div>

            <textarea
              id="topic"
              name="topic"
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
                  if (e.nativeEvent.isComposing || e.nativeEvent.keyCode === 229) return;
                  e.currentTarget.form?.requestSubmit();
                }
              }}
              aria-invalid={error?.kind === 'input' ? true : undefined}
              aria-describedby={error ? 'build-error' : undefined}
              disabled={!!build}
              {...webMcpParamAttrs('STEM concept, molecule, organ, or mechanism to build in 3D.')}
            />

            <div className="bench-composer__bar">
              <div className="suggestions" aria-label="Example prompts">
                {SUGGESTIONS.map((s) => (
                  <button
                    key={s.prompt}
                    type="button"
                    className="suggestion"
                    onClick={() => setTopic(s.prompt)}
                    disabled={!!build}
                  >
                    {s.label}
                  </button>
                ))}
              </div>
              <button type="submit" className="btn btn--primary bench-composer__submit" disabled={!!build}>
                {build ? 'Building…' : 'Build figure'}
                <Icon name="arrowRight" />
              </button>
            </div>

            {error && (
              <p id="build-error" role="alert" className={`build-error build-error--${error.kind}`}>
                {error.kind === 'refused' ? <strong>Can’t build that one. </strong> : null}
                {error.kind === 'failed' ? <strong>The build didn’t finish. </strong> : null}
                {error.message}
              </p>
            )}

            {build && (
              <div className="build-inline" aria-live="polite">
                <div className="build-inline__head">
                  <strong>Building “{build.topic}”</strong>
                  <span className="chip chip--cloud">
                    <Icon name="cloud" size={14} />
                    Cloud · Gemini
                  </span>
                </div>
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
              </div>
            )}
          </form>

          <div
            className={`bench-pdf ${dragOver ? 'is-drag' : ''}`}
            onDragOver={(e) => {
              e.preventDefault();
              setDragOver(true);
            }}
            onDragLeave={() => setDragOver(false)}
            onDrop={onDropPdf}
          >
            <div className="workbench__head">
              <span className="mono workbench__eyebrow">02 · STUDY A PDF</span>
              <span className="mono caption">Highlight &amp; grill</span>
            </div>

            <div className="bench-pdf__body">
              <h2 className="bench-pdf__title">Read &amp; get grilled by AI</h2>
              <p className="muted bench-pdf__desc">
                Drop a textbook chapter or paper to highlight passages, test your recall, or turn a paragraph into a 3D
                figure.
              </p>
            </div>

            <div className="bench-pdf__foot">
              <input
                ref={fileInputRef}
                id="pdf-upload"
                type="file"
                accept="application/pdf,.pdf"
                className="sr-only"
                disabled={pdfBusy}
                onChange={(e) => void handlePdfFile(e.target.files?.[0])}
              />
              <label htmlFor="pdf-upload" className="btn btn--secondary bench-pdf__btn">
                <Icon name="upload" size={16} />
                {pdfBusy ? 'Reading PDF…' : 'Upload PDF'}
              </label>
              <span className="mono caption">Or drop .pdf here</span>
            </div>

            {pdfError && (
              <p className="build-error build-error--input" role="alert">
                {pdfError}
              </p>
            )}
          </div>
        </section>

        {/* Band 2: Conditional Your Bench Shelf (hidden when empty) */}
        {hasSavedItems && (
          <section aria-labelledby="your-bench-title" className="your-bench">
            <div className="chapter-head">
              <div className="chapter-head__left">
                <span className="mono chapter-head__num">SAVED WORKSPACE</span>
                <h2 id="your-bench-title">Your bench</h2>
              </div>
              <span className="mono caption">
                {docs.length > 0 ? `${docs.length} ${docs.length === 1 ? 'PDF' : 'PDFs'}` : ''}
                {docs.length > 0 && mine.length > 0 ? ' · ' : ''}
                {mine.length > 0 ? `${mine.length} custom ${mine.length === 1 ? 'figure' : 'figures'}` : ''}
              </span>
            </div>

            <div className="bench-items">
              {docs.map((d) => {
                const count = noteCounts.get(d.id) ?? 0;
                return (
                  <article key={d.id} className="bench-item">
                    <span className="bench-item__thumb">
                      {d.thumbnail ? (
                        <img src={d.thumbnail} alt="" className="thumb__img thumb__img--cover" />
                      ) : (
                        <span className="thumb__empty">
                          <Icon name="fileText" size={22} />
                        </span>
                      )}
                    </span>
                    <div className="bench-item__body">
                      <span className="mono bench-item__kind">PDF DOCUMENT</span>
                      <h3 className="bench-item__title">
                        <a href={`#/doc/${d.id}`} className="card-link">
                          {d.title}
                        </a>
                      </h3>
                      <span className="mono caption">
                        {d.pageCount} {d.pageCount === 1 ? 'page' : 'pages'} · {count}{' '}
                        {count === 1 ? 'grill note' : 'grill notes'}
                      </span>
                    </div>
                    <button
                      type="button"
                      className="icon-btn icon-btn--sm bench-item__remove"
                      aria-label={`Remove ${d.title}`}
                      onClick={() => setPendingDelete({kind: 'pdf', doc: d, noteCount: count})}
                    >
                      <Icon name="trash" size={16} />
                    </button>
                  </article>
                );
              })}

              {mine.map((f) => (
                <article key={f.id} className="bench-item bench-item--generated">
                  <span className="bench-item__thumb">
                    <Thumb figure={f} />
                  </span>
                  <div className="bench-item__body">
                    <span className="mono bench-item__kind">{f.subject.toUpperCase()} · AI-GENERATED</span>
                    <h3 className="bench-item__title">
                      <a href={`#/fig/${f.id}`} className="card-link">
                        {f.title}
                      </a>
                    </h3>
                    <span className="mono caption">
                      {results[f.id]
                        ? `Quiz ${formatScore(results[f.id].score)}/${results[f.id].total}`
                        : `${f.parts.length} parts`}{' '}
                      · not reviewed
                    </span>
                  </div>
                  <button
                    type="button"
                    className="icon-btn icon-btn--sm bench-item__remove"
                    aria-label={`Remove ${f.title}`}
                    onClick={() => setPendingDelete({kind: 'figure', figure: f})}
                  >
                    <Icon name="trash" size={16} />
                  </button>
                </article>
              ))}
            </div>
          </section>
        )}

        {/* Band 3 & 4: Sticky Atlas Index + Featured Specimens + Chaptered Plates */}
        <section aria-labelledby="verified-title" className="atlas-section">
          <div className="atlas-bar">
            <div className="atlas-bar__top">
              <div className="chapter-head__left">
                <span className="mono chapter-head__num">CURATED CATALOG</span>
                <h2 id="verified-title">Verified figures</h2>
                <span className="mono caption atlas-bar__note">Checked by hand · textbook data</span>
              </div>
              <search className="shelf__search">
                <label htmlFor="figure-search" className="sr-only">
                  Filter verified figures
                </label>
                <input
                  id="figure-search"
                  type="search"
                  value={query}
                  placeholder="Search figures, parts, concepts…"
                  onChange={(e) => setQuery(e.target.value)}
                />
              </search>
            </div>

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
          </div>

          {/* Band 4A: Featured PBR Specimens (shown on unfiltered 'All') */}
          {isUnfilteredAll && featuredFigures.length > 0 && (
            <div className="featured-block">
              <div className="subchapter-head">
                <span className="mono subchapter-head__tag">FEATURED 3D ANATOMY · PBR SPECIMENS</span>
                <span className="mono caption">Cross-section · Move parts · Full screen</span>
              </div>
              <ul className="plates plates--featured">
                {featuredFigures.map((f) => (
                  <li key={f.id}>
                    <PlateCard figure={f} result={results[f.id]} featured />
                  </li>
                ))}
              </ul>
            </div>
          )}

          {/* Band 4B: Chaptered Subject Grids (on 'All') or Focused Filtered Grid */}
          {isUnfilteredAll ? (
            <div className="chapters">
              {chapters.map((chapter) => (
                <section
                  key={chapter.subject}
                  className="subject-chapter"
                  aria-labelledby={`chapter-${chapter.subject.toLowerCase().replace(/\s+/g, '-')}`}
                >
                  <div className="subchapter-head">
                    <div className="subchapter-head__title-group">
                      <span className="mono subchapter-head__num">
                        {String(chapter.index).padStart(2, '0')} /
                      </span>
                      <h3
                        id={`chapter-${chapter.subject.toLowerCase().replace(/\s+/g, '-')}`}
                        className="subchapter-head__title"
                      >
                        {chapter.subject}
                      </h3>
                      <span className="mono caption">{chapter.figures.length} plates</span>
                    </div>
                    <button
                      type="button"
                      className="btn--ghost mono subchapter-head__only"
                      onClick={() => setSubjectFilter(chapter.subject)}
                    >
                      Only {chapter.subject} →
                    </button>
                  </div>
                  <ul className="plates">
                    {chapter.figures.map((f) => (
                      <li key={f.id}>
                        <PlateCard figure={f} result={results[f.id]} />
                      </li>
                    ))}
                  </ul>
                </section>
              ))}
            </div>
          ) : filteredVerified.length === 0 ? (
            <div className="shelf__empty">
              <p className="muted flush">
                No verified figures match “{query.trim() || subjectFilter}”.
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
            <div className="filtered-results">
              <div className="subchapter-head">
                <span className="mono caption">
                  Showing {filteredVerified.length} {filteredVerified.length === 1 ? 'plate' : 'plates'}
                  {subjectFilter !== 'All' ? ` in ${subjectFilter}` : ''}
                  {trimmedQuery ? ` matching “${query.trim()}”` : ''}
                </span>
                {(subjectFilter !== 'All' || trimmedQuery) && (
                  <button
                    type="button"
                    className="btn--ghost mono subchapter-head__only"
                    onClick={() => {
                      setSubjectFilter('All');
                      setQuery('');
                    }}
                  >
                    Show all {VERIFIED.length} →
                  </button>
                )}
              </div>
              <ul className="plates">
                {filteredVerified.map((f) => (
                  <li key={f.id}>
                    <PlateCard figure={f} result={results[f.id]} />
                  </li>
                ))}
              </ul>
            </div>
          )}
        </section>
      </main>

      <ConfirmDialog
        open={pendingDelete !== null}
        eyebrow={pendingDelete?.kind === 'pdf' ? 'REMOVE PDF DOCUMENT' : 'REMOVE SAVED FIGURE'}
        title={
          pendingDelete?.kind === 'pdf'
            ? `Remove “${pendingDelete.doc.title}”?`
            : pendingDelete?.kind === 'figure'
              ? `Remove “${pendingDelete.figure.title}”?`
              : 'Remove item?'
        }
        description={
          pendingDelete?.kind === 'pdf'
            ? pendingDelete.noteCount > 0
              ? `This deletes the PDF and its ${pendingDelete.noteCount} saved grill ${
                  pendingDelete.noteCount === 1 ? 'note' : 'notes'
                } from this browser. This cannot be undone.`
              : 'This deletes the uploaded PDF from this browser. This cannot be undone.'
            : 'This removes the generated 3D figure and any saved quiz score from this browser. This cannot be undone.'
        }
        confirmLabel={pendingDelete?.kind === 'pdf' ? 'Remove PDF' : 'Remove figure'}
        onConfirm={() => {
          if (pendingDelete?.kind === 'pdf') removePdfDoc(pendingDelete.doc.id);
          else if (pendingDelete?.kind === 'figure') removeFigure(pendingDelete.figure.id);
        }}
        onClose={() => setPendingDelete(null)}
      />
    </div>
  );
}

function PlateCard({figure, result, featured = false}: {figure: Figure; result?: QuizResult; featured?: boolean}) {
  return (
    <a href={`#/fig/${figure.id}`} className={`plate-link ${featured ? 'plate-link--featured' : ''}`}>
      <article className={`plate ${featured ? 'plate--featured' : ''}`}>
        <div className={`plate__art ${figure.thumbnail ? 'plate__art--render' : ''}`}>
          <Thumb figure={figure} />
          {figure.modelUrl && <span className="mono plate__badge">PBR 3D</span>}
        </div>
        <header className="plate__head">
          <div className="plate__eyebrow">
            <span className="mono plate__fig">
              FIG. {String(figure.number).padStart(2, '0')} · {figure.subject.toUpperCase()}
            </span>
            {result && (
              <span className="mono plate__score">
                {formatScore(result.score)}/{result.total}
              </span>
            )}
          </div>
          <h3 className="plate__title">{figure.title}</h3>
        </header>
        <p className="plate__caption">{figure.caption}</p>
        <footer className="mono plate__foot">
          <span>
            {figure.parts.length} parts · {figure.questions?.length ?? 0} questions
          </span>
          <span className="plate__cta" aria-hidden="true">
            Explore →
          </span>
        </footer>
      </article>
    </a>
  );
}
