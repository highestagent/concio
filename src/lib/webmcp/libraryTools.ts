import {VERIFIED} from '../../data/catalog';
import type {Figure, GrillNote, PdfDoc, Subject} from '../../data/types';
import type {QuizResult} from '../store';
import type {WebMcpTool} from './types';

const SUBJECTS: readonly Subject[] = ['Chemistry', 'Biology', 'Physics', 'Earth science', 'Engineering', 'Math'];

export interface LibraryBenchEnv {
  userFigures: Figure[];
  docs: PdfDoc[];
  notes: GrillNote[];
  quizResults: Record<string, QuizResult>;
  go(to: string): void;
  setFilter(subject: Subject | 'All', query: string): void;
  buildNewFigure(topic: string): Promise<Figure>;
}

/** Route-scoped WebMCP tools for `#/` (catalog + quiz weak-spot query + open/build routing). */
export function createLibraryTools(env: LibraryBenchEnv): WebMcpTool<never, unknown>[] {
  const queryBench: WebMcpTool<{
    query?: string;
    subject?: Subject | 'All';
    onlyWeakQuizScores?: boolean;
    applyToUi?: boolean;
  }> = {
    name: 'query_study_bench',
    description:
      'Searches Concio’s 56 verified STEM figures, saved custom figures, uploaded PDFs, Socratic grill takeaways, and quiz scores (including lowest/weakest topics).',
    inputSchema: {
      type: 'object',
      properties: {
        query: {type: 'string', description: 'Optional keyword matching figure titles, captions, part names, or PDF notes.'},
        subject: {
          type: 'string',
          enum: ['All', ...SUBJECTS],
          description: 'Optional STEM subject filter.',
        },
        onlyWeakQuizScores: {
          type: 'boolean',
          description: 'When true, returns only figures where the student took the quiz and scored below 100%.',
        },
        applyToUi: {
          type: 'boolean',
          description: 'When true, also updates the visible Library subject filter and search box.',
        },
      },
    },
    annotations: {readOnlyHint: true},
    execute: ({query = '', subject = 'All', onlyWeakQuizScores = false, applyToUi = false}) => {
      const q = query.trim().toLowerCase();
      const subj = subject === 'All' || SUBJECTS.includes(subject as Subject) ? subject : 'All';
      if (applyToUi) env.setFilter(subj, query.trim());

      const allFigures = [...VERIFIED, ...env.userFigures];
      const matchedFigures = allFigures
        .filter((f) => {
          if (subj !== 'All' && f.subject !== subj) return false;
          const res = env.quizResults[f.id];
          if (onlyWeakQuizScores && (!res || res.score >= res.total)) return false;
          if (!q) return true;
          return (
            f.title.toLowerCase().includes(q) ||
            f.caption.toLowerCase().includes(q) ||
            f.subject.toLowerCase().includes(q) ||
            f.parts.some((p) => p.name.toLowerCase().includes(q))
          );
        })
        .slice(0, 25)
        .map((f) => {
          const res = env.quizResults[f.id];
          return {
            id: f.id,
            number: f.number,
            title: f.title,
            subject: f.subject,
            caption: f.caption,
            verified: f.verified,
            hasPbrModel: Boolean(f.modelUrl),
            partCount: f.parts.length,
            quizScore: res ? `${res.score}/${res.total}` : null,
          };
        });

      const matchedDocs = env.docs
        .filter((d) => !q || d.title.toLowerCase().includes(q))
        .map((d) => ({
          id: d.id,
          title: d.title,
          pageCount: d.pageCount,
          noteCount: env.notes.filter((n) => n.docId === d.id).length,
        }));

      const matchedNotes = q
        ? env.notes
            .filter(
              (n) =>
                n.quote.toLowerCase().includes(q) ||
                (n.takeaway?.toLowerCase().includes(q) ?? false) ||
                (n.userNote?.toLowerCase().includes(q) ?? false),
            )
            .slice(0, 10)
            .map((n) => ({docId: n.docId, noteId: n.id, page: n.page, quote: n.quote, takeaway: n.takeaway}))
        : [];

      return {
        totalVerified: VERIFIED.length,
        totalCustomFigures: env.userFigures.length,
        figures: matchedFigures,
        pdfs: matchedDocs,
        matchingNotes: matchedNotes,
      };
    },
  };

  const openItem: WebMcpTool<{figureId?: string; docId?: string; buildPrompt?: string}> = {
    name: 'open_or_build_study_item',
    description:
      'Opens an existing 3D figure by figureId, opens an uploaded PDF by docId, or generates and opens a brand-new 3D figure in the cloud from buildPrompt when no existing plate matches.',
    inputSchema: {
      type: 'object',
      properties: {
        figureId: {type: 'string', description: 'Existing figure id to open (e.g. "human-heart", "water").'},
        docId: {type: 'string', description: 'Uploaded PDF document id to open.'},
        buildPrompt: {
          type: 'string',
          description: 'STEM topic description to generate as a new 3D figure via Firebase AI Logic.',
        },
      },
    },
    annotations: {consequentialHint: true},
    execute: async ({figureId, docId, buildPrompt}) => {
      if (figureId) {
        const found = [...VERIFIED, ...env.userFigures].find((f) => f.id === figureId);
        if (!found) throw new Error(`Unknown figureId "${figureId}". Call query_study_bench first.`);
        env.go(`/fig/${found.id}`);
        return {ok: true, opened: 'figure', id: found.id, title: found.title};
      }
      if (docId) {
        const found = env.docs.find((d) => d.id === docId);
        if (!found) throw new Error(`Unknown docId "${docId}". Call query_study_bench first.`);
        env.go(`/doc/${found.id}`);
        return {ok: true, opened: 'pdf', id: found.id, title: found.title};
      }
      if (buildPrompt?.trim()) {
        const fig = await env.buildNewFigure(buildPrompt.trim());
        return {ok: true, built: true, id: fig.id, title: fig.title};
      }
      throw new Error('Provide one of figureId, docId, or buildPrompt.');
    },
  };

  return [queryBench, openItem] as unknown as WebMcpTool<never, unknown>[];
}
