import {useSyncExternalStore} from 'react';
import {VERIFIED} from '../data/catalog';
import type {Figure} from '../data/types';

/**
 * The learner's own figures. Kept in localStorage for now so they survive
 * reloads and work offline; the same interface will sync through Firestore.
 */
const KEY = 'concio.figures.v1';
const CHANGE = 'concio:figures';

let cache: Figure[] | null = null;

function read(): Figure[] {
  if (cache) return cache;
  try {
    const raw = localStorage.getItem(KEY);
    cache = raw ? (JSON.parse(raw) as Figure[]) : [];
  } catch {
    cache = [];
  }
  return cache;
}

function write(figures: Figure[]) {
  cache = figures;
  try {
    localStorage.setItem(KEY, JSON.stringify(figures));
  } catch {
    // Storage full or blocked: keep the in-memory copy for this session.
  }
  window.dispatchEvent(new Event(CHANGE));
}

export function userFigures(): Figure[] {
  return read();
}

export function saveFigure(figure: Figure) {
  const rest = read().filter((f) => f.id !== figure.id);
  write([figure, ...rest]);
}

export function updateFigure(id: string, patch: Partial<Figure>) {
  write(read().map((f) => (f.id === id ? {...f, ...patch} : f)));
}

export function removeFigure(id: string) {
  write(read().filter((f) => f.id !== id));
}

export function findFigure(id: string): Figure | undefined {
  return VERIFIED.find((f) => f.id === id) ?? read().find((f) => f.id === id);
}

export function nextFigureNumber(): number {
  return Math.max(VERIFIED.length, ...read().map((f) => f.number)) + 1;
}

function subscribe(onChange: () => void) {
  const onStorage = (e: StorageEvent) => {
    if (e.key === KEY) {
      cache = null;
      onChange();
    }
  };
  window.addEventListener(CHANGE, onChange);
  window.addEventListener('storage', onStorage);
  return () => {
    window.removeEventListener(CHANGE, onChange);
    window.removeEventListener('storage', onStorage);
  };
}

export function useUserFigures(): Figure[] {
  return useSyncExternalStore(subscribe, read);
}

/* ---------- Quiz results ---------- */

export interface QuizResult {
  score: number;
  total: number;
  at: number;
}

const RESULTS_KEY = 'concio.quiz.v1';
let results: Record<string, QuizResult> | null = null;

function readResults(): Record<string, QuizResult> {
  if (results) return results;
  try {
    results = JSON.parse(localStorage.getItem(RESULTS_KEY) || '{}') as Record<string, QuizResult>;
  } catch {
    results = {};
  }
  return results;
}

export function saveQuizResult(figureId: string, result: QuizResult) {
  results = {...readResults(), [figureId]: result};
  try {
    localStorage.setItem(RESULTS_KEY, JSON.stringify(results));
  } catch {
    // Keep the in-memory copy.
  }
  window.dispatchEvent(new Event(CHANGE));
}

export function useQuizResults(): Record<string, QuizResult> {
  return useSyncExternalStore(subscribe, readResults);
}
