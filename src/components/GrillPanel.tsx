import {useEffect, useState, type FormEvent} from 'react';
import type {GrillNote, GrillVerdict} from '../data/types';
import {warmUpDeviceModel} from '../lib/ai';
import type {BuildStep} from '../lib/build';
import {webMcpFormAttrs, webMcpParamAttrs} from '../lib/webmcp';
import {WhereChip} from './Chips';
import {ConfirmDialog} from './ConfirmDialog';
import {Icon} from './Icon';

export type FigureBuildState =
  | {status: 'building'; topic: string; step: BuildStep}
  | {status: 'done'; topic: string; figureId: string; title: string}
  | {status: 'error'; topic: string; message: string; refused: boolean; onGrillFallback?: () => void};

export interface NotePendingState {
  kind: 'start' | 'reply' | 'wrap';
  error?: string;
  failedReply?: string;
}

interface Props {
  pageCount: number;
  currentPage: number;
  notes: GrillNote[];
  activeNote: GrillNote | null;
  activePending: NotePendingState | null;
  figureBuild: FigureBuildState | null;
  onSelectNote: (noteId: string | null) => void;
  onJumpToNote: (note: GrillNote) => void;
  onDeleteNote: (note: GrillNote) => void;
  onRetryStart: (note: GrillNote) => void;
  onSubmitReply: (note: GrillNote, reply: string) => void;
  onWrapUp: (note: GrillNote) => void;
  onContinueGrill: (note: GrillNote) => void;
  onSaveMarginNote: (note: GrillNote, text: string) => void;
  onManualGrill: (page: number, quote: string) => void;
  onDismissFigureBuild: () => void;
}

const VERDICT_META: Record<GrillVerdict, {label: string; icon: 'check' | 'half' | 'x'}> = {
  solid: {label: 'Solid', icon: 'check'},
  partial: {label: 'Partly there', icon: 'half'},
  shaky: {label: 'Gap to close', icon: 'x'},
};

const BUILD_STEPS: {key: BuildStep; label: string}[] = [
  {key: 'plan', label: 'Lesson plan: parts, notes, facts'},
  {key: 'scene', label: 'Writing the 3D scene'},
  {key: 'check', label: 'Checking geometry, repairing once if needed'},
];

export function GrillPanel({
  pageCount,
  currentPage,
  notes,
  activeNote,
  activePending,
  figureBuild,
  onSelectNote,
  onJumpToNote,
  onDeleteNote,
  onRetryStart,
  onSubmitReply,
  onWrapUp,
  onContinueGrill,
  onSaveMarginNote,
  onManualGrill,
  onDismissFigureBuild,
}: Props) {
  const [replyDraft, setReplyDraft] = useState('');
  const [replyError, setReplyError] = useState('');
  const [marginDraft, setMarginDraft] = useState('');
  const [marginSaved, setMarginSaved] = useState(false);

  const [manualOpen, setManualOpen] = useState(false);
  const [manualPage, setManualPage] = useState(currentPage);
  const [manualQuote, setManualQuote] = useState('');
  const [manualError, setManualError] = useState('');
  const [noteToDelete, setNoteToDelete] = useState<GrillNote | null>(null);

  useEffect(() => {
    setReplyDraft('');
    setReplyError('');
    setMarginDraft(activeNote?.userNote ?? '');
    setMarginSaved(false);
  }, [activeNote?.id, activeNote?.userNote]);

  useEffect(() => {
    if (!manualOpen) setManualPage(currentPage);
  }, [currentPage, manualOpen]);

  useEffect(() => {
    if (activePending?.failedReply) {
      setReplyDraft((cur) => cur || activePending.failedReply!);
    }
  }, [activePending?.failedReply]);

  const busyForActive = activePending;
  const userReplies = activeNote ? activeNote.turns.filter((t) => t.role === 'user').length : 0;

  function submitReply(e: FormEvent) {
    e.preventDefault();
    if (!activeNote) return;
    const text = replyDraft.trim();
    if (!text) {
      setReplyError('Write your reasoning first.');
      return;
    }
    // Must stay synchronous in submit gesture for Gemini Nano activation.
    warmUpDeviceModel();
    setReplyError('');
    setReplyDraft('');
    onSubmitReply(activeNote, text);
  }

  function submitManual(e: FormEvent) {
    e.preventDefault();
    const quote = manualQuote.trim();
    if (quote.length < 3) {
      setManualError('Paste or type at least a short sentence from the PDF.');
      return;
    }
    warmUpDeviceModel();
    const clampedPage = Math.min(Math.max(1, Number(manualPage) || 1), pageCount);
    setManualError('');
    setManualQuote('');
    setManualOpen(false);
    onManualGrill(clampedPage, quote);
  }

  return (
    <>
      {figureBuild && <FigureBuildBanner state={figureBuild} onDismiss={onDismissFigureBuild} />}

      {activeNote ? (
        <section className="panel" aria-labelledby="grill-title">
          <div className="grill-head">
            <button type="button" className="btn--ghost grill-back" onClick={() => onSelectNote(null)}>
              <Icon name="arrowLeft" size={14} />
              All notes ({notes.length})
            </button>
            <div className="grill-head__actions">
              {activeNote.rects.length > 0 && (
                <button
                  type="button"
                  className="chip chip--quiet grill-jump"
                  onClick={() => onJumpToNote(activeNote)}
                  title="Scroll PDF to this highlight"
                >
                  Show on p. {activeNote.page}
                </button>
              )}
              <button
                type="button"
                className="icon-btn icon-btn--sm"
                aria-label={`Delete note ${activeNote.number}`}
                onClick={() => setNoteToDelete(activeNote)}
              >
                <Icon name="trash" size={16} />
              </button>
            </div>
          </div>

          <div className="panel__head">
            <h2 id="grill-title">
              Note #{activeNote.number} · p. {activeNote.page}
            </h2>
            <span className="mono caption">{activeNote.status === 'done' ? 'Takeaway saved' : 'Active grill'}</span>
          </div>

          <blockquote className="grill-quote">{activeNote.quote}</blockquote>

          {activeNote.figureId && (
            <a href={`#/fig/${activeNote.figureId}`} className="btn btn--secondary grill-fig-link">
              <Icon name="cube" size={16} />
              Open 3D figure
              <Icon name="arrowRight" size={16} />
            </a>
          )}

          <div className="grill-thread">
            {activeNote.turns.map((turn, idx) =>
              turn.role === 'ai' ? (
                <div key={idx} className="answer">
                  {turn.verdict && (
                    <div className={`grill-verdict grill-verdict--${turn.verdict}`}>
                      <Icon name={VERDICT_META[turn.verdict].icon} size={15} strokeWidth={2.4} />
                      <span>{VERDICT_META[turn.verdict].label}</span>
                    </div>
                  )}
                  <p>{turn.text}</p>
                  {turn.where && <WhereChip where={turn.where} />}
                </div>
              ) : (
                <div key={idx} className="grill-user">
                  <span className="mono caption">You</span>
                  <p>{turn.text}</p>
                </div>
              ),
            )}

            {activeNote.turns.length === 0 && !busyForActive && !activeNote.figureId && (
              <div className="answer answer--error">
                <p>No question was generated for this passage yet.</p>
                <button
                  type="button"
                  className="btn btn--secondary feedback__next"
                  onClick={() => {
                    warmUpDeviceModel();
                    onRetryStart(activeNote);
                  }}
                >
                  Ask question
                </button>
              </div>
            )}

            {busyForActive && !busyForActive.error && (
              <div className="answer" role="status" aria-label="AI is thinking">
                <span className="typing" aria-hidden="true">
                  <span />
                  <span />
                  <span />
                </span>
              </div>
            )}

            {busyForActive?.error && (
              <div className="answer answer--error" role="alert">
                <p>
                  <strong>Couldn’t reach the tutor.</strong> {busyForActive.error}
                </p>
                <button
                  type="button"
                  className="btn btn--secondary feedback__next"
                  onClick={() => {
                    warmUpDeviceModel();
                    if (busyForActive.kind === 'start') {
                      onRetryStart(activeNote);
                    } else if (busyForActive.kind === 'reply' && busyForActive.failedReply) {
                      setReplyDraft('');
                      onSubmitReply(activeNote, busyForActive.failedReply);
                    } else if (busyForActive.kind === 'wrap') {
                      onWrapUp(activeNote);
                    }
                  }}
                >
                  Try again
                </button>
              </div>
            )}
          </div>

          {activeNote.status === 'active' ? (
            <>
              <form className="grill-form" onSubmit={submitReply} noValidate>
                <label htmlFor="grill-reply" className="sr-only">
                  Your explanation
                </label>
                <textarea
                  id="grill-reply"
                  rows={2}
                  value={replyDraft}
                  disabled={Boolean(busyForActive && !busyForActive.error)}
                  placeholder="Explain your reasoning…"
                  onChange={(e) => {
                    setReplyDraft(e.target.value);
                    if (replyError) setReplyError('');
                  }}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' && !e.shiftKey) {
                      e.preventDefault();
                      if (e.nativeEvent.isComposing || e.nativeEvent.keyCode === 229) return;
                      e.currentTarget.form?.requestSubmit();
                    }
                  }}
                  aria-invalid={replyError ? true : undefined}
                  aria-describedby={replyError ? 'grill-reply-error' : undefined}
                />
                <div className="grill-form__actions">
                  <button
                    type="submit"
                    className="btn btn--primary"
                    disabled={Boolean(busyForActive && !busyForActive.error)}
                  >
                    Send reply
                    <Icon name="arrowRight" size={16} />
                  </button>
                  <button
                    type="button"
                    className="btn btn--secondary"
                    disabled={userReplies === 0 || Boolean(busyForActive && !busyForActive.error)}
                    onClick={() => {
                      warmUpDeviceModel();
                      onWrapUp(activeNote);
                    }}
                  >
                    Wrap up &amp; takeaway
                  </button>
                </div>
              </form>
              {replyError && (
                <p id="grill-reply-error" className="caption field-error" role="alert">
                  {replyError}
                </p>
              )}
              <p className="caption">
                Every turn auto-saves here as a note. Runs on-device when Gemini Nano is ready, or in the cloud.
              </p>
            </>
          ) : (
            <div className="grill-takeaway">
              {activeNote.takeaway && (
                <div className="answer">
                  <span className="mono caption takeaway-eyebrow">
                    Takeaway
                  </span>
                  <p>{activeNote.takeaway}</p>
                  {activeNote.takeawayWhere && <WhereChip where={activeNote.takeawayWhere} verb="takeaway written" />}
                </div>
              )}

              <div className="grill-margin">
                <label htmlFor="margin-note" className="mono caption">
                  Your margin note
                </label>
                <textarea
                  id="margin-note"
                  rows={2}
                  value={marginDraft}
                  placeholder="Add your own reminder or link to an exam topic…"
                  onChange={(e) => {
                    setMarginDraft(e.target.value);
                    if (marginSaved) setMarginSaved(false);
                  }}
                  onBlur={() => {
                    if (marginDraft.trim() !== (activeNote.userNote ?? '').trim()) {
                      onSaveMarginNote(activeNote, marginDraft.trim());
                      setMarginSaved(true);
                    }
                  }}
                />
                <div className="grill-margin__row">
                  <button
                    type="button"
                    className="btn btn--secondary"
                    onClick={() => {
                      onSaveMarginNote(activeNote, marginDraft.trim());
                      setMarginSaved(true);
                    }}
                  >
                    Save margin note
                  </button>
                  {marginSaved && <span className="mono caption">Saved</span>}
                </div>
              </div>

              <button
                type="button"
                className="btn btn--ghost feedback__next"
                onClick={() => onContinueGrill(activeNote)}
              >
                Continue grilling
              </button>
            </div>
          )}
        </section>
      ) : (
        <section className="panel" aria-labelledby="notes-title">
          <div className="panel__head">
            <h2 id="notes-title">Grill notes</h2>
            <span className="mono caption">{notes.length}</span>
          </div>

          {notes.length === 0 ? (
            <p className="muted flush">
              Highlight any passage in the PDF and choose <strong>Grill with AI</strong>. Every session is saved here as
              a numbered note.
            </p>
          ) : (
            <ul className="notes-list">
              {notes.map((n) => {
                const lastAi = [...n.turns].reverse().find((t) => t.role === 'ai');
                const rounds = n.turns.filter((t) => t.role === 'user').length;
                return (
                  <li key={n.id}>
                    <button
                      type="button"
                      className="note-card"
                      onClick={() => {
                        onSelectNote(n.id);
                        if (n.rects.length > 0) onJumpToNote(n);
                      }}
                    >
                      <span className="note-card__top">
                        <span className="part__num">{n.number}</span>
                        <span className="mono caption">p. {n.page}</span>
                        <span className="mono caption note-card__status">
                          {n.status === 'done' ? 'Takeaway' : `${rounds} ${rounds === 1 ? 'reply' : 'replies'}`}
                        </span>
                      </span>
                      <span className="note-card__quote">“{n.quote}”</span>
                      {(n.takeaway || lastAi?.text) && (
                        <span className="note-card__summary">{n.takeaway ?? lastAi?.text}</span>
                      )}
                    </button>
                  </li>
                );
              })}
            </ul>
          )}

          <div className="manual-grill">
            <button
              type="button"
              className="btn btn--secondary"
              aria-expanded={manualOpen}
              onClick={() => setManualOpen((v) => !v)}
            >
              <Icon name="note" size={16} />
              {manualOpen ? 'Hide passage form' : 'Grill pasted passage'}
            </button>

            {manualOpen && (
              <form
                className="manual-grill__form"
                onSubmit={submitManual}
                noValidate
                {...webMcpFormAttrs(
                  'grill_pdf_passage',
                  'Starts a Socratic AI grill session on a specific page and passage of the open PDF.',
                )}
              >
                <div className="manual-grill__page">
                  <label htmlFor="manual-page" className="mono caption">
                    Page
                  </label>
                  <input
                    id="manual-page"
                    name="page"
                    type="number"
                    min={1}
                    max={pageCount}
                    value={manualPage}
                    onChange={(e) => setManualPage(Number(e.target.value))}
                    {...webMcpParamAttrs('1-based PDF page number where the passage appears.')}
                  />
                </div>
                <label htmlFor="manual-quote" className="sr-only">
                  Passage to grill
                </label>
                <textarea
                  id="manual-quote"
                  name="quote"
                  rows={3}
                  value={manualQuote}
                  placeholder="Paste or type a passage from the PDF (helpful for keyboard navigation or scanned pages)…"
                  onChange={(e) => {
                    setManualQuote(e.target.value);
                    if (manualError) setManualError('');
                  }}
                  {...webMcpParamAttrs('Exact sentence or paragraph from the PDF to be grilled on.')}
                />
                {manualError && (
                  <p className="caption field-error" role="alert">
                    {manualError}
                  </p>
                )}
                <button type="submit" className="btn btn--primary">
                  <Icon name="spark" size={16} />
                  Start grill
                </button>
              </form>
            )}
          </div>
        </section>
      )}

      <ConfirmDialog
        open={noteToDelete !== null}
        eyebrow="DELETE GRILL NOTE"
        title={noteToDelete ? `Delete Note #${noteToDelete.number} (p. ${noteToDelete.page})?` : 'Delete note?'}
        quote={noteToDelete?.quote}
        description="This deletes the highlight pin, AI grill thread, and your margin note from this browser."
        confirmLabel="Delete note"
        onConfirm={() => {
          if (noteToDelete) onDeleteNote(noteToDelete);
        }}
        onClose={() => setNoteToDelete(null)}
      />
    </>
  );
}

function FigureBuildBanner({state, onDismiss}: {state: FigureBuildState; onDismiss: () => void}) {
  if (state.status === 'building') {
    const stepIndex = state.step === 'repair' ? 2 : BUILD_STEPS.findIndex((s) => s.key === state.step);
    return (
      <section className="panel" aria-live="polite" aria-labelledby="pdf-fig-build">
        <div className="panel__head">
          <h2 id="pdf-fig-build">Building 3D figure</h2>
          <span className="chip chip--cloud">
            <Icon name="cloud" size={14} />
            Cloud · Gemini
          </span>
        </div>
        <p className="caption flush">
          “{state.topic}”
        </p>
        <ol className="steps">
          {BUILD_STEPS.map((s, i) => (
            <li key={s.key} className={i < stepIndex ? 'is-done' : i === stepIndex ? 'is-active' : ''}>
              {i < stepIndex ? (
                <span className="steps__icon steps__icon--done" role="img" aria-label="Done">
                  <Icon name="check" size={16} strokeWidth={2.4} />
                </span>
              ) : (
                <span className={`steps__icon ${i === stepIndex ? 'steps__icon--active' : ''}`} aria-hidden="true" />
              )}
              {i === 2 && state.step === 'repair' ? 'Repairing the scene' : s.label}
            </li>
          ))}
        </ol>
      </section>
    );
  }

  if (state.status === 'done') {
    return (
      <section className="panel" aria-live="polite">
        <div className="panel__head">
          <h2>3D figure ready</h2>
          <button type="button" className="btn--ghost" onClick={onDismiss}>
            Dismiss
          </button>
        </div>
        <p className="muted flush">
          Built <strong>{state.title}</strong> from your highlight.
        </p>
        <a href={`#/fig/${state.figureId}`} className="btn btn--primary">
          Open 3D figure
          <Icon name="arrowRight" size={16} />
        </a>
      </section>
    );
  }

  return (
    <section className="panel" role="alert">
      <div className="panel__head">
        <h2>{state.refused ? 'Can’t show that in 3D' : 'Build didn’t finish'}</h2>
        <button type="button" className="btn--ghost" onClick={onDismiss}>
          Dismiss
        </button>
      </div>
      <p className="muted flush">
        {state.message}
      </p>
      {state.onGrillFallback && (
        <button
          type="button"
          className="btn btn--secondary"
          onClick={() => {
            warmUpDeviceModel();
            state.onGrillFallback?.();
            onDismiss();
          }}
        >
          <Icon name="spark" size={16} />
          Grill this passage instead
        </button>
      )}
    </section>
  );
}
