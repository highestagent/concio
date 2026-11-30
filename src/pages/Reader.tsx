import {useCallback, useMemo, useRef, useState} from 'react';
import type {GrillNote, GrillTurn, PdfDoc} from '../data/types';
import {replyGrill, startGrill, summarizeGrill} from '../lib/ai';
import {buildFigure, BuildRefused} from '../lib/build';
import {
  nextNoteNumber,
  removeGrillNote,
  saveGrillNote,
  updateGrillNote,
  useAllNotes,
} from '../lib/pdfStore';
import {saveFigure} from '../lib/store';
import {AccountMenu} from '../components/AccountMenu';
import {NanoChip, NetworkChip} from '../components/Chips';
import {GrillPanel, type FigureBuildState, type NotePendingState} from '../components/GrillPanel';
import {Icon} from '../components/Icon';
import {PdfViewport} from '../components/PdfViewport';
import {SelectionDialog, type PendingSelection} from '../components/SelectionDialog';
import {useFullscreen} from '../lib/useFullscreen';
import {createPdfTools, useWebMcpTools} from '../lib/webmcp';

export function Reader({doc}: {doc: PdfDoc}) {
  const readerRef = useRef<HTMLElement>(null);
  const {isFullscreen, toggle: toggleFullscreen} = useFullscreen(readerRef, {shortcutKey: 'f'});
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const allNotes = useAllNotes();
  const notes = useMemo(
    () => allNotes.filter((n) => n.docId === doc.id).sort((a, b) => a.number - b.number),
    [allNotes, doc.id],
  );

  const [currentPage, setCurrentPage] = useState(1);
  const [zoom, setZoom] = useState(1.25);
  const [activeNoteId, setActiveNoteId] = useState<string | null>(null);
  const [scrollTarget, setScrollTarget] = useState<{page: number; noteId?: string; nonce: number} | null>(null);

  const [pendingSel, setPendingSel] = useState<PendingSelection | null>(null);
  const [anchorPos, setAnchorPos] = useState<{x: number; y: number} | null>(null);
  const [pendingByNote, setPendingByNote] = useState<Record<string, NotePendingState>>({});
  const [figureBuild, setFigureBuild] = useState<FigureBuildState | null>(null);

  const runByNoteRef = useRef<Record<string, number>>({});
  const activeNote = useMemo(() => notes.find((n) => n.id === activeNoteId) ?? null, [notes, activeNoteId]);

  const nextReq = useCallback((noteId: string) => {
    const next = (runByNoteRef.current[noteId] ?? 0) + 1;
    runByNoteRef.current[noteId] = next;
    return next;
  }, []);

  const isLatestReq = useCallback((noteId: string, reqId: number) => runByNoteRef.current[noteId] === reqId, []);

  const setNotePending = useCallback((noteId: string, state: NotePendingState | null) => {
    setPendingByNote((prev) => {
      if (!state) {
        if (!(noteId in prev)) return prev;
        const copy = {...prev};
        delete copy[noteId];
        return copy;
      }
      return {...prev, [noteId]: state};
    });
  }, []);

  const jumpTo = useCallback((page: number, noteId?: string) => {
    const clamped = Math.min(Math.max(1, page), doc.pageCount);
    setScrollTarget((prev) => ({page: clamped, noteId, nonce: (prev?.nonce ?? 0) + 1}));
  }, [doc.pageCount]);

  const onSelectHighlight = useCallback(
    (sel: PendingSelection | null, anchor: {x: number; y: number} | null) => {
      setPendingSel(sel);
      setAnchorPos(anchor);
    },
    [],
  );

  const dismissDialog = useCallback(() => {
    setPendingSel(null);
    setAnchorPos(null);
  }, []);

  const beginGrill = useCallback(
    async (sel: PendingSelection) => {
      window.getSelection()?.removeAllRanges();
      dismissDialog();

      const now = Date.now();
      const note: GrillNote = {
        id: `note-${now.toString(36)}-${Math.random().toString(36).slice(2, 6)}`,
        docId: doc.id,
        number: nextNoteNumber(doc.id),
        page: sel.page,
        quote: sel.quote,
        context: sel.context,
        rects: sel.rects,
        turns: [],
        status: 'active',
        createdAt: now,
        updatedAt: now,
      };
      saveGrillNote(note);
      setActiveNoteId(note.id);

      const reqId = nextReq(note.id);
      setNotePending(note.id, {kind: 'start'});
      try {
        const answer = await startGrill(doc.title, sel.quote, sel.context);
        if (!isLatestReq(note.id, reqId)) return;
        const turn: GrillTurn = {role: 'ai', text: answer.text, where: answer.where, at: Date.now()};
        updateGrillNote(note.id, {turns: [turn]});
        setNotePending(note.id, null);
      } catch (err) {
        if (!isLatestReq(note.id, reqId)) return;
        setNotePending(note.id, {
          kind: 'start',
          error: err instanceof Error ? err.message : String(err),
        });
      }
    },
    [doc.id, doc.title, dismissDialog, nextReq, isLatestReq, setNotePending],
  );

  const retryStart = useCallback(
    async (note: GrillNote) => {
      const reqId = nextReq(note.id);
      setNotePending(note.id, {kind: 'start'});
      try {
        const answer = await startGrill(doc.title, note.quote, note.context);
        if (!isLatestReq(note.id, reqId)) return;
        const turn: GrillTurn = {role: 'ai', text: answer.text, where: answer.where, at: Date.now()};
        updateGrillNote(note.id, {turns: [turn]});
        setNotePending(note.id, null);
      } catch (err) {
        if (!isLatestReq(note.id, reqId)) return;
        setNotePending(note.id, {
          kind: 'start',
          error: err instanceof Error ? err.message : String(err),
        });
      }
    },
    [doc.title, nextReq, isLatestReq, setNotePending],
  );

  const submitReply = useCallback(
    async (note: GrillNote, replyText: string) => {
      const baseTurns = note.turns;
      const userTurn: GrillTurn = {role: 'user', text: replyText, at: Date.now()};
      const updatedTurns = [...baseTurns, userTurn];
      updateGrillNote(note.id, {turns: updatedTurns, status: 'active'});

      const reqId = nextReq(note.id);
      setNotePending(note.id, {kind: 'reply'});
      try {
        const res = await replyGrill(doc.title, note.quote, note.context, baseTurns, replyText);
        if (!isLatestReq(note.id, reqId)) return;
        const aiText = res.followUp ? `${res.feedback}\n\n${res.followUp}` : res.feedback;
        const aiTurn: GrillTurn = {
          role: 'ai',
          text: aiText,
          where: res.where,
          verdict: res.verdict,
          at: Date.now(),
        };
        updateGrillNote(note.id, {turns: [...updatedTurns, aiTurn]});
        setNotePending(note.id, null);
      } catch (err) {
        if (!isLatestReq(note.id, reqId)) return;
        // Roll back the unanswered student turn so retrying never duplicates it.
        updateGrillNote(note.id, {turns: baseTurns});
        setNotePending(note.id, {
          kind: 'reply',
          error: err instanceof Error ? err.message : String(err),
          failedReply: replyText,
        });
      }
    },
    [doc.title, nextReq, isLatestReq, setNotePending],
  );

  const wrapUp = useCallback(
    async (note: GrillNote) => {
      const reqId = nextReq(note.id);
      setNotePending(note.id, {kind: 'wrap'});
      try {
        const summary = await summarizeGrill(doc.title, note.quote, note.turns);
        if (!isLatestReq(note.id, reqId)) return;
        updateGrillNote(note.id, {
          takeaway: summary.text,
          takeawayWhere: summary.where,
          status: 'done',
        });
        setNotePending(note.id, null);
      } catch (err) {
        if (!isLatestReq(note.id, reqId)) return;
        setNotePending(note.id, {
          kind: 'wrap',
          error: err instanceof Error ? err.message : String(err),
        });
      }
    },
    [doc.title, nextReq, isLatestReq, setNotePending],
  );

  const buildFromSelection = useCallback(
    async (sel: PendingSelection) => {
      window.getSelection()?.removeAllRanges();
      dismissDialog();
      const topic = sel.quote.length > 260 ? `${sel.quote.slice(0, 259)}…` : sel.quote;
      setFigureBuild({status: 'building', topic, step: 'plan'});
      try {
        const fig = await buildFigure(topic, (step) => setFigureBuild({status: 'building', topic, step}));
        saveFigure(fig);
        const existing = notes.find((n) => n.page === sel.page && n.quote === sel.quote);
        if (existing) {
          updateGrillNote(existing.id, {figureId: fig.id});
          setActiveNoteId(existing.id);
        } else {
          const now = Date.now();
          const figNote: GrillNote = {
            id: `note-${now.toString(36)}-${Math.random().toString(36).slice(2, 6)}`,
            docId: doc.id,
            number: nextNoteNumber(doc.id),
            page: sel.page,
            quote: sel.quote,
            context: sel.context,
            rects: sel.rects,
            turns: [],
            takeaway: `Built 3D figure: ${fig.title}`,
            takeawayWhere: 'in_cloud',
            status: 'done',
            figureId: fig.id,
            createdAt: now,
            updatedAt: now,
          };
          saveGrillNote(figNote);
          setActiveNoteId(figNote.id);
        }
        setFigureBuild({status: 'done', topic, figureId: fig.id, title: fig.title});
      } catch (err) {
        const message = err instanceof Error ? err.message : String(err);
        setFigureBuild({
          status: 'error',
          topic,
          message,
          refused: err instanceof BuildRefused,
          onGrillFallback: () => {
            void beginGrill(sel);
          },
        });
      }
    },
    [beginGrill, dismissDialog, doc.id, notes],
  );

  useWebMcpTools(
    createPdfTools({
      doc,
      currentPage,
      notes,
      jumpTo,
      selectNote: setActiveNoteId,
      startPassageGrill: beginGrill,
      buildPassageFigure: buildFromSelection,
    }),
  );

  return (
    <div className="app">
      <header className="topbar">
        <div className="topbar__left">
          <a href="#/library" className="wordmark">
            Concio
          </a>
          <span className="divider-v" aria-hidden="true" />
          <nav aria-label="Breadcrumb" className="breadcrumb">
            <a href="#/library" className="breadcrumb__link">
              <Icon name="arrowLeft" size={14} />
              Library
            </a>{' '}
            / PDF /
          </nav>
          <h1 className="fig-title">{doc.title}</h1>
        </div>
        <div className="topbar__right">
          <NetworkChip />
          <NanoChip />
          <AccountMenu />
        </div>
      </header>

      <main
        ref={readerRef}
        className={`reader${isFullscreen ? ' reader--fullscreen' : ''}${
          isFullscreen && !sidebarOpen ? ' reader--doc-only' : ''
        }`}
      >
        <section className="reader__doc-col" aria-label="PDF document">
          <div className="reader-bar">
            <div className="reader-bar__group">
              <button
                type="button"
                className="icon-btn icon-btn--sm"
                aria-label="Previous page"
                disabled={currentPage <= 1}
                onClick={() => jumpTo(currentPage - 1)}
              >
                <Icon name="chevronLeft" size={16} />
              </button>
              <span className="mono reader-bar__readout">
                Page {currentPage} of {doc.pageCount}
              </span>
              <button
                type="button"
                className="icon-btn icon-btn--sm"
                aria-label="Next page"
                disabled={currentPage >= doc.pageCount}
                onClick={() => jumpTo(currentPage + 1)}
              >
                <Icon name="chevronRight" size={16} />
              </button>
            </div>

            <div className="reader-bar__group">
              <button
                type="button"
                className="icon-btn icon-btn--sm"
                aria-label="Zoom out"
                disabled={zoom <= 0.75}
                onClick={() => setZoom((z) => Math.max(0.75, Math.round((z - 0.15) * 100) / 100))}
              >
                <Icon name="minus" size={16} />
              </button>
              <span className="mono reader-bar__readout">{Math.round(zoom * 100)}%</span>
              <button
                type="button"
                className="icon-btn icon-btn--sm"
                aria-label="Zoom in"
                disabled={zoom >= 2}
                onClick={() => setZoom((z) => Math.min(2, Math.round((z + 0.15) * 100) / 100))}
              >
                <Icon name="plus" size={16} />
              </button>
            </div>

            <div className="reader-bar__group">
              <button
                type="button"
                className="chip chip--quiet reader-bar__notes"
                onClick={() => {
                  setActiveNoteId(null);
                  if (isFullscreen && !sidebarOpen) setSidebarOpen(true);
                }}
              >
                <Icon name="note" size={14} />
                {notes.length} {notes.length === 1 ? 'note' : 'notes'}
              </button>
              {isFullscreen && (
                <button
                  type="button"
                  className="icon-btn icon-btn--sm"
                  aria-label="Notes panel"
                  aria-pressed={sidebarOpen}
                  onClick={() => setSidebarOpen((v) => !v)}
                >
                  <Icon name="sidebar" size={16} />
                </button>
              )}
              <button
                type="button"
                className="icon-btn icon-btn--sm"
                aria-label={isFullscreen ? 'Exit full screen' : 'Enter full screen'}
                onClick={toggleFullscreen}
              >
                <Icon name={isFullscreen ? 'collapse' : 'expand'} size={16} />
              </button>
            </div>
          </div>

          <PdfViewport
            docId={doc.id}
            notes={notes}
            activeNoteId={activeNoteId}
            zoom={zoom}
            scrollTarget={scrollTarget}
            onPageChange={setCurrentPage}
            onSelectHighlight={onSelectHighlight}
            onPickNote={(id) => setActiveNoteId(id)}
          />

          <SelectionDialog
            selection={pendingSel}
            anchorPos={anchorPos}
            onGrill={(sel) => void beginGrill(sel)}
            onBuildFigure={(sel) => void buildFromSelection(sel)}
            onDismiss={dismissDialog}
          />
        </section>

        <aside className="reader__aside" aria-label="Grill and notes">
          <GrillPanel
            pageCount={doc.pageCount}
            currentPage={currentPage}
            notes={notes}
            activeNote={activeNote}
            activePending={activeNote ? pendingByNote[activeNote.id] ?? null : null}
            figureBuild={figureBuild}
            onSelectNote={setActiveNoteId}
            onJumpToNote={(n) => jumpTo(n.page, n.id)}
            onDeleteNote={(n) => {
              nextReq(n.id);
              setNotePending(n.id, null);
              removeGrillNote(n.id);
              if (activeNoteId === n.id) setActiveNoteId(null);
            }}
            onRetryStart={(n) => void retryStart(n)}
            onSubmitReply={(n, reply) => void submitReply(n, reply)}
            onWrapUp={(n) => void wrapUp(n)}
            onContinueGrill={(n) => updateGrillNote(n.id, {status: 'active'})}
            onSaveMarginNote={(n, text) => updateGrillNote(n.id, {userNote: text})}
            onManualGrill={(page, quote) =>
              void beginGrill({page, quote, context: quote, rects: []})
            }
            onDismissFigureBuild={() => setFigureBuild(null)}
          />
        </aside>
      </main>
    </div>
  );
}
