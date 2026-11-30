import type {GrillNote, PdfDoc} from '../../data/types';
import {searchPdfPages} from '../pdf';
import {getPdfBlob} from '../pdfStore';
import type {PendingSelection} from '../../components/SelectionDialog';
import type {WebMcpTool} from './types';

export interface PdfReaderEnv {
  doc: PdfDoc;
  currentPage: number;
  notes: GrillNote[];
  jumpTo(page: number, noteId?: string): void;
  selectNote(noteId: string | null): void;
  startPassageGrill(sel: PendingSelection): Promise<void>;
  buildPassageFigure(sel: PendingSelection): Promise<void>;
}

/** Route-scoped WebMCP tools for `#/doc/:id` (unlocks unrendered IndexedDB PDF pages + 3D cross-linking). */
export function createPdfTools(env: PdfReaderEnv): WebMcpTool<never, unknown>[] {
  const searchDoc: WebMcpTool<{query: string; maxHits?: number}> = {
    name: 'search_pdf_document',
    description:
      'Searches full text across ALL pages of the open PDF in IndexedDB (including lazy/unrendered pages not in the DOM) and returns matching page numbers and snippets.',
    inputSchema: {
      type: 'object',
      properties: {
        query: {type: 'string', description: 'Keyword or phrase to search for across the PDF.'},
        maxHits: {type: 'integer', minimum: 1, maximum: 25, description: 'Maximum matching pages to return (default 10).'},
      },
      required: ['query'],
    },
    annotations: {readOnlyHint: true, untrustedContentHint: true},
    execute: async ({query, maxHits = 10}) => {
      const q = (query ?? '').trim();
      if (!q) throw new Error('Provide a non-empty search query.');
      const buffer = await getPdfBlob(env.doc.id);
      if (!buffer) throw new Error('PDF binary is not available in local storage.');
      const hits = await searchPdfPages(buffer, q, Math.min(25, Math.max(1, maxHits)));
      return {
        docId: env.doc.id,
        title: env.doc.title,
        pageCount: env.doc.pageCount,
        query: q,
        hits,
      };
    },
  };

  const listNotes: WebMcpTool<Record<string, never>> = {
    name: 'list_pdf_study_notes',
    description:
      'Returns the open PDF metadata, current page, and all saved Socratic grill notes, margin notes, and linked 3D figures for this document.',
    inputSchema: {type: 'object', properties: {}},
    annotations: {readOnlyHint: true},
    execute: () => ({
      docId: env.doc.id,
      title: env.doc.title,
      pageCount: env.doc.pageCount,
      currentPage: env.currentPage,
      notes: env.notes.map((n) => ({
        id: n.id,
        number: n.number,
        page: n.page,
        status: n.status,
        quote: n.quote,
        takeaway: n.takeaway,
        userNote: n.userNote,
        figureId: n.figureId,
        turnCount: n.turns.length,
      })),
    }),
  };

  const jumpAndAct: WebMcpTool<{
    page: number;
    noteId?: string;
    passageQuote?: string;
    action?: 'jump_only' | 'start_grill' | 'build_3d_figure';
  }> = {
    name: 'jump_and_study_pdf_passage',
    description:
      'Scrolls the PDF reader to a specific page (or existing note), and optionally starts an AI Socratic grill or builds a 3D figure from a passage on that page.',
    inputSchema: {
      type: 'object',
      properties: {
        page: {
          type: 'integer',
          minimum: 1,
          maximum: env.doc.pageCount,
          description: `1-based page number (1 to ${env.doc.pageCount}).`,
        },
        noteId: {type: 'string', description: 'Optional existing grill note id to open and focus.'},
        passageQuote: {
          type: 'string',
          description: 'Passage text from the page when action is "start_grill" or "build_3d_figure".',
        },
        action: {
          type: 'string',
          enum: ['jump_only', 'start_grill', 'build_3d_figure'],
          description: 'Whether to only scroll to the page, start a Socratic grill note, or build a 3D figure.',
        },
      },
      required: ['page'],
    },
    annotations: {consequentialHint: true},
    execute: async ({page, noteId, passageQuote, action = 'jump_only'}) => {
      const clamped = Math.min(Math.max(1, Math.round(page)), env.doc.pageCount);
      env.jumpTo(clamped, noteId);
      if (noteId) env.selectNote(noteId);

      const quote = passageQuote?.trim() ?? '';
      if (action === 'start_grill') {
        if (quote.length < 3) throw new Error('passageQuote (>= 3 chars) is required for start_grill.');
        await env.startPassageGrill({page: clamped, quote, context: quote, rects: []});
        return {ok: true, page: clamped, started: 'grill'};
      }
      if (action === 'build_3d_figure') {
        if (quote.length < 3) throw new Error('passageQuote (>= 3 chars) is required for build_3d_figure.');
        await env.buildPassageFigure({page: clamped, quote, context: quote, rects: []});
        return {ok: true, page: clamped, started: 'build_3d_figure'};
      }
      return {ok: true, page: clamped, noteId: noteId ?? null};
    },
  };

  return [searchDoc, listNotes, jumpAndAct] as unknown as WebMcpTool<never, unknown>[];
}
