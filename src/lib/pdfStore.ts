import {useSyncExternalStore} from 'react';
import type {GrillNote, PdfDoc} from '../data/types';

/* ---------- IndexedDB for raw PDF binaries ---------- */

const DB_NAME = 'concio.pdfs.v1';
const DB_STORE = 'blobs';

function openDb(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const req = indexedDB.open(DB_NAME, 1);
    req.onupgradeneeded = () => {
      const db = req.result;
      if (!db.objectStoreNames.contains(DB_STORE)) db.createObjectStore(DB_STORE, {keyPath: 'id'});
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error ?? new Error('Could not open local PDF storage.'));
  });
}

export async function putPdfBlob(id: string, data: ArrayBuffer): Promise<void> {
  const db = await openDb();
  try {
    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction(DB_STORE, 'readwrite');
      tx.objectStore(DB_STORE).put({id, data});
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error ?? new Error('Could not save the PDF file locally.'));
    });
  } finally {
    db.close();
  }
}

export async function getPdfBlob(id: string): Promise<ArrayBuffer | null> {
  const db = await openDb();
  try {
    return await new Promise<ArrayBuffer | null>((resolve, reject) => {
      const tx = db.transaction(DB_STORE, 'readonly');
      const req = tx.objectStore(DB_STORE).get(id);
      req.onsuccess = () => {
        const row = req.result as {id: string; data: ArrayBuffer} | undefined;
        resolve(row?.data ?? null);
      };
      req.onerror = () => reject(req.error ?? new Error('Could not read the PDF file from local storage.'));
    });
  } finally {
    db.close();
  }
}

export async function deletePdfBlob(id: string): Promise<void> {
  const db = await openDb();
  try {
    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction(DB_STORE, 'readwrite');
      tx.objectStore(DB_STORE).delete(id);
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error ?? new Error('Could not remove the PDF file.'));
    });
  } finally {
    db.close();
  }
}

/* ---------- localStorage metadata + grill notes + optional Firestore mirror ---------- */

const DOCS_KEY = 'concio.docs.v1';
const DOCS_EVENT = 'concio:docs';
const NOTES_KEY = 'concio.notes.v1';
const NOTES_EVENT = 'concio:notes';

let docsCache: PdfDoc[] | null = null;
let notesCache: GrillNote[] | null = null;

export interface PdfCloudSync {
  savePdfDoc(doc: PdfDoc): void;
  removePdfDoc(id: string): void;
  saveGrillNote(note: GrillNote): void;
  updateGrillNote(id: string, patch: Partial<GrillNote> & {updatedAt: number}): void;
  removeGrillNote(id: string): void;
}

let cloudSink: PdfCloudSync | null = null;

export function registerPdfCloudSync(sink: PdfCloudSync | null) {
  cloudSink = sink;
}

function readDocs(): PdfDoc[] {
  if (docsCache) return docsCache;
  try {
    const raw = localStorage.getItem(DOCS_KEY);
    docsCache = raw ? (JSON.parse(raw) as PdfDoc[]) : [];
  } catch {
    docsCache = [];
  }
  return docsCache;
}

function writeDocs(docs: PdfDoc[]) {
  docsCache = docs;
  try {
    localStorage.setItem(DOCS_KEY, JSON.stringify(docs));
  } catch {
    // Storage full or blocked: keep the in-memory copy for this session.
  }
  window.dispatchEvent(new Event(DOCS_EVENT));
}

function readNotes(): GrillNote[] {
  if (notesCache) return notesCache;
  try {
    const raw = localStorage.getItem(NOTES_KEY);
    notesCache = raw ? (JSON.parse(raw) as GrillNote[]) : [];
  } catch {
    notesCache = [];
  }
  return notesCache;
}

function writeNotes(notes: GrillNote[]) {
  notesCache = notes;
  try {
    localStorage.setItem(NOTES_KEY, JSON.stringify(notes));
  } catch {
    // Storage full or blocked: keep the in-memory copy for this session.
  }
  window.dispatchEvent(new Event(NOTES_EVENT));
}

function subscribeDocs(onChange: () => void) {
  const onStorage = (e: StorageEvent) => {
    if (e.key === null || e.key === DOCS_KEY) {
      docsCache = null;
      onChange();
    }
  };
  window.addEventListener(DOCS_EVENT, onChange);
  window.addEventListener('storage', onStorage);
  return () => {
    window.removeEventListener(DOCS_EVENT, onChange);
    window.removeEventListener('storage', onStorage);
  };
}

function subscribeNotes(onChange: () => void) {
  const onStorage = (e: StorageEvent) => {
    if (e.key === null || e.key === NOTES_KEY) {
      notesCache = null;
      onChange();
    }
  };
  window.addEventListener(NOTES_EVENT, onChange);
  window.addEventListener('storage', onStorage);
  return () => {
    window.removeEventListener(NOTES_EVENT, onChange);
    window.removeEventListener('storage', onStorage);
  };
}

export function usePdfDocs(): PdfDoc[] {
  return useSyncExternalStore(subscribeDocs, readDocs);
}

export function findPdfDoc(id: string): PdfDoc | undefined {
  return readDocs().find((d) => d.id === id);
}

export function readLocalPdfDocsSnapshot(): PdfDoc[] {
  return [...readDocs()];
}

export function hydratePdfDocsFromCloud(docs: PdfDoc[]) {
  writeDocs(docs);
}

export function savePdfDoc(doc: PdfDoc) {
  const rest = readDocs().filter((d) => d.id !== doc.id);
  writeDocs([doc, ...rest]);
  cloudSink?.savePdfDoc(doc);
}

export function removePdfDoc(id: string) {
  writeDocs(readDocs().filter((d) => d.id !== id));
  writeNotes(readNotes().filter((n) => n.docId !== id));
  void deletePdfBlob(id).catch(() => {});
  cloudSink?.removePdfDoc(id);
}

export function useAllNotes(): GrillNote[] {
  return useSyncExternalStore(subscribeNotes, readNotes);
}

export function readLocalGrillNotesSnapshot(): GrillNote[] {
  return [...readNotes()];
}

export function hydrateGrillNotesFromCloud(notes: GrillNote[]) {
  writeNotes(notes);
}

export function getDocNotes(docId: string): GrillNote[] {
  return readNotes()
    .filter((n) => n.docId === docId)
    .sort((a, b) => a.number - b.number);
}

export function saveGrillNote(note: GrillNote) {
  const rest = readNotes().filter((n) => n.id !== note.id);
  writeNotes([...rest, note]);
  cloudSink?.saveGrillNote(note);
}

export function updateGrillNote(id: string, patch: Partial<GrillNote>) {
  const updatedAt = Date.now();
  writeNotes(readNotes().map((n) => (n.id === id ? {...n, ...patch, updatedAt} : n)));
  cloudSink?.updateGrillNote(id, {...patch, updatedAt});
}

export function removeGrillNote(id: string) {
  writeNotes(readNotes().filter((n) => n.id !== id));
  cloudSink?.removeGrillNote(id);
}

export function resetLocalPdfMetadataAndNotes() {
  docsCache = [];
  notesCache = [];
  try {
    localStorage.removeItem(DOCS_KEY);
    localStorage.removeItem(NOTES_KEY);
  } catch {
    // ignore storage restrictions
  }
  window.dispatchEvent(new Event(DOCS_EVENT));
  window.dispatchEvent(new Event(NOTES_EVENT));
}

export function nextNoteNumber(docId: string): number {
  const numbers = readNotes()
    .filter((n) => n.docId === docId)
    .map((n) => n.number);
  return (numbers.length ? Math.max(...numbers) : 0) + 1;
}
