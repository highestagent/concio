import {useCallback, useEffect, useId, useRef, useState, type ChangeEvent, type CSSProperties} from 'react';
import type {GrillNote, HighlightRect} from '../data/types';
import {
  openPdfDocument,
  RenderingCancelledException,
  TextLayer,
  type PdfDocumentLoadingTask,
  type PdfDocumentProxy,
} from '../lib/pdf';
import {getPdfBlob, putPdfBlob} from '../lib/pdfStore';
import type {PendingSelection} from './SelectionDialog';

interface PageSize {
  width: number;
  height: number;
}

interface Props {
  docId: string;
  notes: GrillNote[];
  activeNoteId: string | null;
  zoom: number;
  scrollTarget: {page: number; noteId?: string; nonce: number} | null;
  onPageChange: (page: number) => void;
  onSelectHighlight: (selection: PendingSelection | null, anchor: {x: number; y: number} | null) => void;
  onPickNote: (noteId: string) => void;
}

export function PdfViewport({
  docId,
  notes,
  activeNoteId,
  zoom,
  scrollTarget,
  onPageChange,
  onSelectHighlight,
  onPickNote,
}: Props) {
  const stageRef = useRef<HTMLDivElement>(null);
  const pageRefs = useRef<Map<number, HTMLDivElement>>(new Map());
  const textCache = useRef<Map<number, string>>(new Map());

  const [pdf, setPdf] = useState<PdfDocumentProxy | null>(null);
  const [pageSizes, setPageSizes] = useState<PageSize[]>([]);
  const [visiblePages, setVisiblePages] = useState<Set<number>>(() => new Set([1, 2]));
  const [loadError, setLoadError] = useState<string | null>(null);
  const [reloadNonce, setReloadNonce] = useState(0);
  const reattachId = useId();

  useEffect(() => {
    let alive = true;
    let task: PdfDocumentLoadingTask | null = null;
    setPdf(null);
    setPageSizes([]);
    setLoadError(null);
    textCache.current.clear();

    (async () => {
      const buffer = await getPdfBlob(docId);
      if (!alive) return;
      if (!buffer) {
        setLoadError('This PDF’s notes synced from your account, while the PDF file itself stays only on the browser where you opened it. Re-attach the PDF here to view pages.');
        return;
      }
      task = openPdfDocument(buffer);
      const opened = await task.promise;
      if (!alive) {
        await task.destroy().catch(() => {});
        return;
      }
      const sizes: PageSize[] = [];
      for (let i = 1; i <= opened.numPages; i++) {
        const p = await opened.getPage(i);
        if (!alive) {
          await task.destroy().catch(() => {});
          return;
        }
        const vp = p.getViewport({scale: 1});
        sizes.push({width: vp.width, height: vp.height});
      }
      setPageSizes(sizes);
      setPdf(opened);
    })().catch((err) => {
      if (alive) setLoadError(err instanceof Error ? err.message : 'Could not open this PDF.');
    });

    return () => {
      alive = false;
      void task?.destroy().catch(() => {});
    };
  }, [docId, reloadNonce]);

  const handleReattach = useCallback(
    async (e: ChangeEvent<HTMLInputElement>) => {
      const file = e.target.files?.[0];
      e.target.value = '';
      if (!file) return;
      try {
        const buffer = await file.arrayBuffer();
        await putPdfBlob(docId, buffer);
        setReloadNonce((n) => n + 1);
      } catch (err) {
        setLoadError(err instanceof Error ? err.message : 'Could not attach that PDF file.');
      }
    },
    [docId],
  );

  // Lazy-render pages near the viewport and track the active page number.
  useEffect(() => {
    if (!pageSizes.length) return;
    const renderObserver = new IntersectionObserver(
      (entries) => {
        setVisiblePages((prev) => {
          const next = new Set(prev);
          let changed = false;
          for (const entry of entries) {
            if (entry.isIntersecting) {
              const p = Number((entry.target as HTMLElement).dataset.page);
              if (p && !next.has(p)) {
                next.add(p);
                changed = true;
              }
            }
          }
          return changed ? next : prev;
        });
      },
      {rootMargin: '600px 0px'},
    );

    const activeObserver = new IntersectionObserver(
      (entries) => {
        let bestPage = 0;
        let bestRatio = 0;
        for (const entry of entries) {
          if (entry.isIntersecting && entry.intersectionRatio > bestRatio) {
            bestRatio = entry.intersectionRatio;
            bestPage = Number((entry.target as HTMLElement).dataset.page);
          }
        }
        if (bestPage) onPageChange(bestPage);
      },
      {threshold: [0.25, 0.5, 0.75]},
    );

    for (const el of pageRefs.current.values()) {
      renderObserver.observe(el);
      activeObserver.observe(el);
    }
    return () => {
      renderObserver.disconnect();
      activeObserver.disconnect();
    };
  }, [pageSizes.length, onPageChange]);

  // Jump to requested page or pinned note.
  useEffect(() => {
    if (!scrollTarget) return;
    const pinEl = scrollTarget.noteId
      ? stageRef.current?.querySelector<HTMLElement>(`[data-note-pin="${CSS.escape(scrollTarget.noteId)}"]`)
      : null;
    const targetEl = pinEl ?? pageRefs.current.get(scrollTarget.page);
    if (!targetEl) return;
    setVisiblePages((prev) => {
      if (prev.has(scrollTarget.page)) return prev;
      const next = new Set(prev);
      next.add(scrollTarget.page);
      return next;
    });
    targetEl.scrollIntoView({behavior: 'smooth', block: 'center'});
  }, [scrollTarget]);

  const captureSelection = useCallback(() => {
    const sel = window.getSelection();
    if (!sel || sel.isCollapsed || sel.rangeCount === 0) {
      onSelectHighlight(null, null);
      return;
    }
    const quote = sel.toString().replace(/\s+/g, ' ').trim();
    if (quote.length < 3) {
      onSelectHighlight(null, null);
      return;
    }
    const range = sel.getRangeAt(0);
    const stage = stageRef.current;
    if (!stage) return;

    const anchorNode = range.commonAncestorContainer;
    const anchorEl = anchorNode.nodeType === Node.ELEMENT_NODE ? (anchorNode as Element) : anchorNode.parentElement;
    const pageEl = anchorEl?.closest<HTMLElement>('.pdf-page');
    if (!pageEl || !stage.contains(pageEl)) return;

    const page = Number(pageEl.dataset.page);
    const pageBox = pageEl.getBoundingClientRect();
    if (!page || pageBox.width <= 0 || pageBox.height <= 0) return;

    const rects = normalizeRects(Array.from(range.getClientRects()), pageBox);
    if (rects.length === 0) {
      onSelectHighlight(null, null);
      return;
    }

    const rangeBox = range.getBoundingClientRect();
    const anchorX = rangeBox.left + rangeBox.width / 2;
    const anchorY = rangeBox.top - 10;

    const fullPageText = textCache.current.get(page) ?? '';
    const context = extractContext(fullPageText, quote);

    onSelectHighlight({page, quote, context, rects}, {x: anchorX, y: anchorY});
  }, [onSelectHighlight]);

  useEffect(() => {
    const onSelectionChange = () => {
      const sel = window.getSelection();
      if (!sel || sel.isCollapsed) onSelectHighlight(null, null);
    };
    const onScroll = () => onSelectHighlight(null, null);
    document.addEventListener('selectionchange', onSelectionChange);
    window.addEventListener('scroll', onScroll, {passive: true});
    return () => {
      document.removeEventListener('selectionchange', onSelectionChange);
      window.removeEventListener('scroll', onScroll);
    };
  }, [onSelectHighlight]);

  const setPageRef = useCallback((page: number, el: HTMLDivElement | null) => {
    if (el) pageRefs.current.set(page, el);
    else pageRefs.current.delete(page);
  }, []);

  const cachePageText = useCallback((page: number, text: string) => {
    textCache.current.set(page, text);
  }, []);

  if (loadError) {
    return (
      <div className="pdf-stage pdf-stage--empty" role="alert">
        <p className="build-error">{loadError}</p>
        <div className="pdf-reattach">
          <input
            id={reattachId}
            type="file"
            accept="application/pdf,.pdf"
            className="sr-only"
            onChange={(e) => void handleReattach(e)}
          />
          <label htmlFor={reattachId} className="btn btn--secondary">
            Re-attach local PDF
          </label>
        </div>
      </div>
    );
  }

  if (!pdf || pageSizes.length === 0) {
    return (
      <div className="pdf-stage pdf-stage--empty" role="status">
        <span className="mono caption">Loading PDF pages…</span>
      </div>
    );
  }

  return (
    <div
      ref={stageRef}
      className="pdf-stage"
      onPointerUp={captureSelection}
      onKeyUp={captureSelection}
    >
      {pageSizes.map((size, idx) => {
        const pageNum = idx + 1;
        const pageNotes = notes.filter((n) => n.page === pageNum);
        return (
          <PdfPage
            key={pageNum}
            pdf={pdf}
            pageNumber={pageNum}
            baseSize={size}
            zoom={zoom}
            shouldRender={visiblePages.has(pageNum)}
            notes={pageNotes}
            activeNoteId={activeNoteId}
            onMountRef={setPageRef}
            onTextReady={cachePageText}
            onPickNote={onPickNote}
          />
        );
      })}
    </div>
  );
}

interface PageProps {
  pdf: PdfDocumentProxy;
  pageNumber: number;
  baseSize: PageSize;
  zoom: number;
  shouldRender: boolean;
  notes: GrillNote[];
  activeNoteId: string | null;
  onMountRef: (page: number, el: HTMLDivElement | null) => void;
  onTextReady: (page: number, text: string) => void;
  onPickNote: (noteId: string) => void;
}

function PdfPage({
  pdf,
  pageNumber,
  baseSize,
  zoom,
  shouldRender,
  notes,
  activeNoteId,
  onMountRef,
  onTextReady,
  onPickNote,
}: PageProps) {
  const wrapRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const textRef = useRef<HTMLDivElement>(null);
  const [selecting, setSelecting] = useState(false);

  const width = Math.round(baseSize.width * zoom);
  const height = Math.round(baseSize.height * zoom);

  useEffect(() => {
    onMountRef(pageNumber, wrapRef.current);
    return () => onMountRef(pageNumber, null);
  }, [pageNumber, onMountRef]);

  useEffect(() => {
    if (!shouldRender) return;
    let cancelled = false;
    let renderTask: {cancel(): void; promise: Promise<void>} | null = null;
    let textLayer: TextLayer | null = null;

    (async () => {
      const page = await pdf.getPage(pageNumber);
      if (cancelled) return;

      const viewport = page.getViewport({scale: zoom});
      const canvas = canvasRef.current;
      const textDiv = textRef.current;
      if (!canvas || !textDiv) return;

      const dpr = Math.min(window.devicePixelRatio || 1, 2.5);
      canvas.width = Math.max(1, Math.floor(viewport.width * dpr));
      canvas.height = Math.max(1, Math.floor(viewport.height * dpr));
      const ctx = canvas.getContext('2d');
      if (!ctx) return;

      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      renderTask = page.render({canvas, canvasContext: ctx, viewport});
      await renderTask.promise;
      if (cancelled) return;

      const textContent = await page.getTextContent();
      if (cancelled) return;

      const joined = textContent.items
        .map((it) => ('str' in it ? it.str : ''))
        .join(' ')
        .replace(/\s+/g, ' ')
        .trim();
      onTextReady(pageNumber, joined);

      textDiv.innerHTML = '';
      textLayer = new TextLayer({
        textContentSource: textContent,
        container: textDiv,
        viewport,
      });
      await textLayer.render();
      if (cancelled) return;

      // Keep PDF.js's endOfContent marker so rapid drag selections stay bounded.
      const end = document.createElement('div');
      end.className = 'endOfContent';
      textDiv.appendChild(end);
    })().catch((err) => {
      if (err instanceof RenderingCancelledException || cancelled) return;
    });

    return () => {
      cancelled = true;
      renderTask?.cancel();
      textLayer?.cancel();
    };
  }, [pdf, pageNumber, zoom, shouldRender, onTextReady]);

  return (
    <div
      ref={wrapRef}
      data-page={pageNumber}
      className="pdf-page"
      style={{width: `${width}px`, height: `${height}px`}}
      aria-label={`Page ${pageNumber}`}
    >
      <canvas ref={canvasRef} className="pdf-page__canvas" />

      <div className="pdf-page__highlights" aria-hidden={notes.length === 0 ? true : undefined}>
        {notes.map((note) => {
          const isActive = note.id === activeNoteId;
          const first = note.rects[0];
          return (
            <div key={note.id} className={`pdf-highlight-group ${isActive ? 'is-active' : ''}`}>
              {note.rects.map((r, i) => (
                <span
                  key={i}
                  className={`pdf-highlight ${isActive ? 'is-active' : ''}`}
                  style={{
                    left: `${r.x * 100}%`,
                    top: `${r.y * 100}%`,
                    width: `${r.w * 100}%`,
                    height: `${r.h * 100}%`,
                  }}
                />
              ))}
              {first && (
                <button
                  type="button"
                  data-note-pin={note.id}
                  className="pdf-pin"
                  aria-pressed={isActive}
                  aria-label={`Open note ${note.number} on page ${note.page}`}
                  style={{
                    left: `${Math.max(0.01, first.x) * 100}%`,
                    top: `${Math.max(0.01, first.y) * 100}%`,
                  }}
                  onClick={() => onPickNote(note.id)}
                >
                  {note.number}
                </button>
              )}
            </div>
          );
        })}
      </div>

      <div
        ref={textRef}
        className={`pdf-page__text textLayer ${selecting ? 'selecting' : ''}`}
        style={{'--total-scale-factor': String(zoom)} as CSSProperties}
        onPointerDown={() => setSelecting(true)}
        onPointerUp={() => setSelecting(false)}
      />

      <span className="pdf-page__num mono" aria-hidden="true">
        p. {pageNumber}
      </span>
    </div>
  );
}

/** Converts DOM client rects into deduplicated 0..1 page coordinates. */
function normalizeRects(raw: DOMRect[], pageBox: DOMRect): HighlightRect[] {
  const rects: HighlightRect[] = [];
  for (const r of raw) {
    if (r.width < 2 || r.height < 2) continue;
    const x = clamp01((r.left - pageBox.left) / pageBox.width);
    const y = clamp01((r.top - pageBox.top) / pageBox.height);
    const right = clamp01((r.right - pageBox.left) / pageBox.width);
    const bottom = clamp01((r.bottom - pageBox.top) / pageBox.height);
    const w = right - x;
    const h = bottom - y;
    if (w <= 0.002 || h <= 0.002) continue;
    rects.push({x, y, w, h});
  }

  // Merge fragments on the same visual line so highlights look crisp.
  rects.sort((a, b) => a.y - b.y || a.x - b.x);
  const merged: HighlightRect[] = [];
  for (const r of rects) {
    const prev = merged[merged.length - 1];
    if (prev && Math.abs(prev.y - r.y) < 0.012 && Math.abs(prev.h - r.h) < 0.012 && r.x <= prev.x + prev.w + 0.02) {
      const right = Math.max(prev.x + prev.w, r.x + r.w);
      const bottom = Math.max(prev.y + prev.h, r.y + r.h);
      prev.x = Math.min(prev.x, r.x);
      prev.y = Math.min(prev.y, r.y);
      prev.w = right - prev.x;
      prev.h = bottom - prev.y;
    } else {
      merged.push({...r});
    }
  }
  return merged;
}

function clamp01(n: number): number {
  return Math.min(1, Math.max(0, n));
}

function extractContext(pageText: string, quote: string): string {
  if (!pageText) return '';
  const needle = quote.slice(0, 48).toLowerCase();
  const idx = pageText.toLowerCase().indexOf(needle);
  if (idx === -1) return pageText.slice(0, 900);
  const start = Math.max(0, idx - 350);
  const end = Math.min(pageText.length, idx + quote.length + 350);
  return pageText.slice(start, end);
}
