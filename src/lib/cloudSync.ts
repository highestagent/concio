import type {User} from 'firebase/auth';
import {
  collection,
  deleteDoc,
  doc,
  getDocs,
  onSnapshot,
  query,
  setDoc,
  updateDoc,
  where,
  writeBatch,
  type Unsubscribe,
} from 'firebase/firestore';
import type {Figure, GrillNote, PdfDoc} from '../data/types';
import {db} from './firebase';
import {
  hydrateGrillNotesFromCloud,
  hydratePdfDocsFromCloud,
  readLocalGrillNotesSnapshot,
  readLocalPdfDocsSnapshot,
  registerPdfCloudSync,
} from './pdfStore';
import {
  hydrateFiguresFromCloud,
  hydrateQuizResultsFromCloud,
  readLocalFiguresSnapshot,
  readLocalQuizResultsSnapshot,
  registerFigureCloudSync,
  type QuizResult,
} from './store';

export type CloudSyncStatus = 'syncing' | 'synced' | 'error';

/**
 * Cloud Firestore rejects `undefined` values anywhere in a payload.
 * Strip undefined object keys recursively while keeping arrays intact.
 */
export function stripUndefined<T>(value: T): T {
  if (Array.isArray(value)) {
    return value.map((item) => stripUndefined(item)) as unknown as T;
  }
  if (value !== null && typeof value === 'object') {
    const out: Record<string, unknown> = {};
    for (const [k, v] of Object.entries(value as Record<string, unknown>)) {
      if (v !== undefined) out[k] = stripUndefined(v);
    }
    return out as T;
  }
  return value;
}

function formatFirestoreError(err: unknown): string {
  const msg = err instanceof Error ? err.message : String(err);
  if (/permission|insufficient/i.test(msg)) {
    return 'Firestore rules blocked this write. Deploy firestore.rules to concio-learn.';
  }
  if (/not-found|has not been used|disabled/i.test(msg)) {
    return 'Cloud Firestore is not enabled on concio-learn yet.';
  }
  return 'Could not reach Cloud Firestore right now; changes are saved locally.';
}

let activeUnsubs: Unsubscribe[] = [];
let activeSessionToken = 0;

/** Stops any active Firestore snapshot listeners and detaches store sinks. */
export function stopCloudSync() {
  activeSessionToken++;
  for (const unsub of activeUnsubs) unsub();
  activeUnsubs = [];
  registerFigureCloudSync(null);
  registerPdfCloudSync(null);
}

/**
 * Starts real-time Firestore synchronization for the signed-in user, merging
 * any pre-sign-in local guest data into `users/{uid}/...` on first snapshot.
 */
export function startCloudSync(
  user: User,
  onStatus: (status: CloudSyncStatus, error?: string) => void,
) {
  stopCloudSync();
  const token = activeSessionToken;
  const uid = user.uid;
  onStatus('syncing');

  const localFigures = readLocalFiguresSnapshot();
  const localQuizzes = readLocalQuizResultsSnapshot();
  const localDocs = readLocalPdfDocsSnapshot();
  const localNotes = readLocalGrillNotesSnapshot();

  const reportError = (err: unknown) => {
    if (token !== activeSessionToken) return;
    onStatus('error', formatFirestoreError(err));
  };

  const settled = {figures: false, quizzes: false, pdfs: false, notes: false};
  const markSettled = (key: keyof typeof settled) => {
    if (token !== activeSessionToken) return;
    settled[key] = true;
    if (settled.figures && settled.quizzes && settled.pdfs && settled.notes) {
      onStatus('synced');
    }
  };

  // Upsert profile document so account metadata is visible in Firestore.
  void setDoc(
    doc(db, 'users', uid),
    stripUndefined({
      displayName: user.displayName ?? '',
      email: user.email ?? '',
      photoURL: user.photoURL ?? '',
      updatedAt: Date.now(),
    }),
    {merge: true},
  ).catch(reportError);

  // Register live write-through sinks while signed in.
  registerFigureCloudSync({
    saveFigure(figure) {
      void setDoc(
        doc(db, 'users', uid, 'figures', figure.id),
        stripUndefined({...figure, updatedAt: Date.now()}),
      ).catch(reportError);
    },
    updateFigure(id, patch) {
      void updateDoc(
        doc(db, 'users', uid, 'figures', id),
        stripUndefined({...patch, updatedAt: Date.now()}),
      ).catch(reportError);
    },
    removeFigure(id) {
      void deleteDoc(doc(db, 'users', uid, 'figures', id)).catch(reportError);
    },
    saveQuizResult(figureId, result) {
      void setDoc(
        doc(db, 'users', uid, 'quizResults', figureId),
        stripUndefined({figureId, ...result}),
      ).catch(reportError);
    },
  });

  registerPdfCloudSync({
    savePdfDoc(pdfDoc) {
      void setDoc(
        doc(db, 'users', uid, 'pdfs', pdfDoc.id),
        stripUndefined({...pdfDoc, updatedAt: Date.now()}),
      ).catch(reportError);
    },
    removePdfDoc(id) {
      void (async () => {
        const batch = writeBatch(db);
        batch.delete(doc(db, 'users', uid, 'pdfs', id));
        const notesSnap = await getDocs(
          query(collection(db, 'users', uid, 'notes'), where('docId', '==', id)),
        );
        notesSnap.forEach((d) => batch.delete(d.ref));
        await batch.commit();
      })().catch(reportError);
    },
    saveGrillNote(note) {
      void setDoc(doc(db, 'users', uid, 'notes', note.id), stripUndefined(note)).catch(reportError);
    },
    updateGrillNote(id, patch) {
      void updateDoc(doc(db, 'users', uid, 'notes', id), stripUndefined(patch)).catch(reportError);
    },
    removeGrillNote(id) {
      void deleteDoc(doc(db, 'users', uid, 'notes', id)).catch(reportError);
    },
  });

  let mergedFigures = false;
  activeUnsubs.push(
    onSnapshot(
      collection(db, 'users', uid, 'figures'),
      (snap) => {
        if (token !== activeSessionToken) return;
        const cloud = snap.docs.map((d) => d.data() as Figure);
        cloud.sort((a, b) => (b.createdAt ?? 0) - (a.createdAt ?? 0));

        if (!mergedFigures) {
          mergedFigures = true;
          const cloudIds = new Set(cloud.map((f) => f.id));
          const missing = localFigures.filter((f) => !cloudIds.has(f.id));
          for (const fig of missing) {
            void setDoc(
              doc(db, 'users', uid, 'figures', fig.id),
              stripUndefined({...fig, updatedAt: Date.now()}),
            ).catch(reportError);
          }
          if (missing.length > 0) {
            hydrateFiguresFromCloud([...missing, ...cloud]);
            markSettled('figures');
            return;
          }
        }
        hydrateFiguresFromCloud(cloud);
        markSettled('figures');
      },
      reportError,
    ),
  );

  let mergedQuizzes = false;
  activeUnsubs.push(
    onSnapshot(
      collection(db, 'users', uid, 'quizResults'),
      (snap) => {
        if (token !== activeSessionToken) return;
        const cloud: Record<string, QuizResult> = {};
        snap.forEach((d) => {
          const data = d.data() as QuizResult & {figureId?: string};
          const id = data.figureId || d.id;
          cloud[id] = {score: data.score, total: data.total, at: data.at};
        });

        if (!mergedQuizzes) {
          mergedQuizzes = true;
          const merged = {...cloud};
          for (const [figId, localRes] of Object.entries(localQuizzes)) {
            const remoteRes = cloud[figId];
            if (!remoteRes || localRes.at > remoteRes.at) {
              merged[figId] = localRes;
              void setDoc(
                doc(db, 'users', uid, 'quizResults', figId),
                stripUndefined({figureId: figId, ...localRes}),
              ).catch(reportError);
            }
          }
          hydrateQuizResultsFromCloud(merged);
          markSettled('quizzes');
          return;
        }
        hydrateQuizResultsFromCloud(cloud);
        markSettled('quizzes');
      },
      reportError,
    ),
  );

  let mergedPdfs = false;
  activeUnsubs.push(
    onSnapshot(
      collection(db, 'users', uid, 'pdfs'),
      (snap) => {
        if (token !== activeSessionToken) return;
        const cloud = snap.docs.map((d) => d.data() as PdfDoc);
        cloud.sort((a, b) => (b.createdAt ?? 0) - (a.createdAt ?? 0));

        if (!mergedPdfs) {
          mergedPdfs = true;
          const cloudIds = new Set(cloud.map((d) => d.id));
          const missing = localDocs.filter((d) => !cloudIds.has(d.id));
          for (const pdfDoc of missing) {
            void setDoc(
              doc(db, 'users', uid, 'pdfs', pdfDoc.id),
              stripUndefined({...pdfDoc, updatedAt: Date.now()}),
            ).catch(reportError);
          }
          if (missing.length > 0) {
            hydratePdfDocsFromCloud([...missing, ...cloud]);
            markSettled('pdfs');
            return;
          }
        }
        hydratePdfDocsFromCloud(cloud);
        markSettled('pdfs');
      },
      reportError,
    ),
  );

  let mergedNotes = false;
  activeUnsubs.push(
    onSnapshot(
      collection(db, 'users', uid, 'notes'),
      (snap) => {
        if (token !== activeSessionToken) return;
        const cloud = snap.docs.map((d) => d.data() as GrillNote);
        cloud.sort((a, b) => a.number - b.number || a.createdAt - b.createdAt);

        if (!mergedNotes) {
          mergedNotes = true;
          const cloudIds = new Set(cloud.map((n) => n.id));
          const missing = localNotes.filter((n) => !cloudIds.has(n.id));
          for (const note of missing) {
            void setDoc(doc(db, 'users', uid, 'notes', note.id), stripUndefined(note)).catch(reportError);
          }
          if (missing.length > 0) {
            hydrateGrillNotesFromCloud([...cloud, ...missing]);
            markSettled('notes');
            return;
          }
        }
        hydrateGrillNotesFromCloud(cloud);
        markSettled('notes');
      },
      reportError,
    ),
  );
}
