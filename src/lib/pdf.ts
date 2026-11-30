import * as pdfjsLib from 'pdfjs-dist';
import workerSrc from 'pdfjs-dist/build/pdf.worker.min.mjs?url';
import type {PdfDoc} from '../data/types';
import {putPdfBlob, savePdfDoc} from './pdfStore';

pdfjsLib.GlobalWorkerOptions.workerSrc = workerSrc;

export type PdfDocumentProxy = pdfjsLib.PDFDocumentProxy;
export type PdfDocumentLoadingTask = pdfjsLib.PDFDocumentLoadingTask;
export type PdfPageProxy = pdfjsLib.PDFPageProxy;
export {TextLayer, RenderingCancelledException} from 'pdfjs-dist';

/**
 * Starts loading an ArrayBuffer with PDF.js. Copies the bytes first so PDF.js's
 * worker transfer never detaches the caller's buffer.
 */
export function openPdfDocument(buffer: ArrayBuffer): PdfDocumentLoadingTask {
  return pdfjsLib.getDocument({data: new Uint8Array(buffer.slice(0))});
}

export interface PdfSearchHit {
  page: number;
  matchCount: number;
  snippet: string;
}

/** Searches across all pages of a PDF ArrayBuffer (including unrendered pages). */
export async function searchPdfPages(buffer: ArrayBuffer, query: string, maxHits = 10): Promise<PdfSearchHit[]> {
  const needle = query.trim().toLowerCase();
  if (!needle) return [];
  const task = openPdfDocument(buffer);
  try {
    const pdf = await task.promise;
    const hits: PdfSearchHit[] = [];
    for (let p = 1; p <= pdf.numPages && hits.length < maxHits; p++) {
      const page = await pdf.getPage(p);
      const tc = await page.getTextContent();
      const text = tc.items
        .map((it) => ('str' in it ? it.str : ''))
        .join(' ')
        .replace(/\s+/g, ' ')
        .trim();
      const lower = text.toLowerCase();
      const firstIdx = lower.indexOf(needle);
      if (firstIdx === -1) continue;

      let matchCount = 0;
      let pos = firstIdx;
      while (pos !== -1) {
        matchCount++;
        pos = lower.indexOf(needle, pos + needle.length);
      }

      const start = Math.max(0, firstIdx - 70);
      const end = Math.min(text.length, firstIdx + needle.length + 90);
      const prefix = start > 0 ? '…' : '';
      const suffix = end < text.length ? '…' : '';
      hits.push({page: p, matchCount, snippet: `${prefix}${text.slice(start, end)}${suffix}`});
    }
    return hits;
  } finally {
    await task.destroy().catch(() => {});
  }
}

/** Validates, thumbnails, and persists a user-selected PDF locally. */
export async function importPdfFile(file: File): Promise<PdfDoc> {
  const isPdf = file.type === 'application/pdf' || file.name.toLowerCase().endsWith('.pdf');
  if (!isPdf) throw new Error('Choose a PDF file (.pdf).');
  if (file.size === 0) throw new Error('That PDF file is empty.');

  const buffer = await file.arrayBuffer();
  let task: PdfDocumentLoadingTask | null = null;
  try {
    task = openPdfDocument(buffer);
    const pdf = await task.promise;
    const meta = await pdf.getMetadata().catch(() => null);
    const rawTitle = (meta?.info as {Title?: unknown} | undefined)?.Title;
    const baseName = file.name.replace(/\.pdf$/i, '').trim() || 'Untitled PDF';
    const title = typeof rawTitle === 'string' && rawTitle.trim() ? rawTitle.trim() : baseName;

    const thumbnail = await renderThumb(pdf);
    const id = `doc-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`;
    const doc: PdfDoc = {
      id,
      title,
      fileName: file.name,
      pageCount: pdf.numPages,
      sizeBytes: file.size,
      thumbnail: thumbnail ?? undefined,
      createdAt: Date.now(),
    };

    await putPdfBlob(id, buffer);
    savePdfDoc(doc);
    return doc;
  } catch (err) {
    if (err instanceof Error && /Choose a PDF|empty/.test(err.message)) throw err;
    throw new Error('Could not read that PDF. Make sure it isn’t damaged or password-protected.');
  } finally {
    await task?.destroy().catch(() => {});
  }
}

async function renderThumb(pdf: PdfDocumentProxy): Promise<string | null> {
  try {
    const page = await pdf.getPage(1);
    const base = page.getViewport({scale: 1});
    const targetW = 320;
    const targetH = 220;
    const scale = Math.min(targetW / base.width, targetH / base.height);
    const viewport = page.getViewport({scale});
    const canvas = document.createElement('canvas');
    canvas.width = Math.max(1, Math.round(viewport.width));
    canvas.height = Math.max(1, Math.round(viewport.height));
    const ctx = canvas.getContext('2d');
    if (!ctx) return null;
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    await page.render({canvas, canvasContext: ctx, viewport}).promise;
    return canvas.toDataURL('image/jpeg', 0.8);
  } catch {
    return null;
  }
}
