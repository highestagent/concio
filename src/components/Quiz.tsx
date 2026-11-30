import {useCallback, useEffect, useRef, useState, type FormEvent} from 'react';
import type {Figure, Question} from '../data/types';
import {gradeAnswer, quizHint, warmUpDeviceModel, type InferenceWhere, type Verdict} from '../lib/ai';
import {saveQuizResult} from '../lib/store';
import {WhereChip} from './Chips';
import {Icon} from './Icon';

type Outcome = 'correct' | 'second' | 'partly' | 'missed';
type Phase = 'asking' | 'grading' | 'wrong' | 'answered' | 'done';

interface Feedback {
  verdict: Verdict;
  /** What the student gave, in words. */
  given: string;
  /** Model feedback for typed answers. */
  text?: string;
  where?: InferenceWhere;
}

export interface QuizState {
  figure: Figure;
  questions: Question[];
  index: number;
  question: Question | null;
  phase: Phase;
  attempt: number;
  outcomes: (Outcome | null)[];
  feedback: Feedback | null;
  hint: {state: 'loading'} | {state: 'ready'; text: string; where: InferenceWhere} | {state: 'error'} | null;
  /** Part the student tapped, or the right part once revealed. */
  highlight: string | null;
  score: number;
  answerTap(partId: string): void;
  answerChoice(option: number): void;
  answerText(text: string): void;
  getHint(): void;
  tryAgain(): void;
  showAnswer(): void;
  next(): void;
  restart(): void;
}

const LABEL: Record<Question['kind'], string> = {tap: 'Tap the part', choice: 'Choose', type: 'Type'};

export function useQuiz(figure: Figure): QuizState {
  const questions = figure.questions ?? [];
  const [index, setIndex] = useState(0);
  const [phase, setPhase] = useState<Phase>('asking');
  const [attempt, setAttempt] = useState(1);
  const [outcomes, setOutcomes] = useState<(Outcome | null)[]>(() => questions.map(() => null));
  const [feedback, setFeedback] = useState<Feedback | null>(null);
  const [hint, setHint] = useState<QuizState['hint']>(null);
  const [highlight, setHighlight] = useState<string | null>(null);
  const run = useRef(0); // ignores late AI replies after moving on

  const question = questions[index] ?? null;
  const partName = useCallback((id: string) => figure.parts.find((p) => p.id === id)?.name ?? id, [figure.parts]);

  const settle = (outcome: Outcome, fb: Feedback) => {
    setOutcomes((o) => o.map((v, i) => (i === index ? outcome : v)));
    setFeedback(fb);
    setPhase('answered');
  };

  const judge = (correct: boolean, given: string) => {
    if (correct) settle(attempt === 1 ? 'correct' : 'second', {verdict: 'correct', given});
    else if (attempt === 1) {
      setFeedback({verdict: 'incorrect', given});
      setPhase('wrong');
    } else settle('missed', {verdict: 'incorrect', given});
  };

  const answerTap = (partId: string) => {
    if (question?.kind !== 'tap' || phase !== 'asking') return;
    setHighlight(partId);
    judge(partId === question.answer, partName(partId));
  };

  const answerChoice = (option: number) => {
    if (question?.kind !== 'choice' || phase !== 'asking') return;
    judge(option === question.answer, question.options[option]);
  };

  const answerText = (text: string) => {
    if (question?.kind !== 'type' || phase !== 'asking') return;
    warmUpDeviceModel(); // still inside the submit gesture
    const id = ++run.current;
    setPhase('grading');
    gradeAnswer(question.prompt, question.answer, text)
      .then((g) => {
        if (id !== run.current) return;
        settle(g.verdict === 'correct' ? 'correct' : g.verdict === 'partly' ? 'partly' : 'missed', {
          verdict: g.verdict,
          given: text,
          text: g.feedback,
          where: g.where,
        });
      })
      .catch(() => {
        if (id !== run.current) return;
        // Grading unavailable: show the model answer and let the student judge.
        settle('partly', {verdict: 'partly', given: text, text: 'Grading isn’t available right now. Compare your answer with the explanation below.'});
      });
  };

  const getHint = () => {
    if (!question || phase !== 'wrong' || !feedback) return;
    warmUpDeviceModel();
    const id = run.current;
    setHint({state: 'loading'});
    quizHint(figure, question.prompt, feedback.given)
      .then((h) => id === run.current && setHint({state: 'ready', text: h.text, where: h.where}))
      .catch(() => id === run.current && setHint({state: 'error'}));
  };

  const tryAgain = () => {
    setAttempt(2);
    setPhase('asking');
    setHighlight(null);
  };

  const showAnswer = () => {
    if (!question || !feedback) return;
    settle('missed', feedback);
  };

  // Reveal the right part on the figure once a tap question is settled.
  useEffect(() => {
    if (phase === 'answered' && question?.kind === 'tap') setHighlight(question.answer);
  }, [phase, question]);

  const score = outcomes.reduce((s, o) => s + (o === 'correct' || o === 'second' ? 1 : o === 'partly' ? 0.5 : 0), 0);

  const next = () => {
    run.current++;
    setHint(null);
    setFeedback(null);
    setHighlight(null);
    setAttempt(1);
    if (index + 1 >= questions.length) {
      setPhase('done');
      saveQuizResult(figure.id, {score, total: questions.length, at: Date.now()});
    } else {
      setIndex(index + 1);
      setPhase('asking');
    }
  };

  const restart = () => {
    run.current++;
    setIndex(0);
    setPhase('asking');
    setAttempt(1);
    setOutcomes(questions.map(() => null));
    setFeedback(null);
    setHint(null);
    setHighlight(null);
  };

  return {
    figure,
    questions,
    index,
    question,
    phase,
    attempt,
    outcomes,
    feedback,
    hint,
    highlight,
    score,
    answerTap,
    answerChoice,
    answerText,
    getHint,
    tryAgain,
    showAnswer,
    next,
    restart,
  };
}

export const formatScore = (n: number) => (Number.isInteger(n) ? String(n) : `${Math.floor(n)}½`);

/** The question itself, shown above the figure. */
export function QuestionCard({quiz}: {quiz: QuizState}) {
  const {question, index, questions, phase, outcomes} = quiz;
  const [draft, setDraft] = useState('');
  const [pick, setPick] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    setDraft('');
    setPick('');
    setError('');
  }, [index, phase === 'done']);

  if (phase === 'done' || !question) {
    return (
      <div className="qcard">
        <span className="qcard__meta mono">Quiz complete</span>
        <h2 className="qcard__prompt">
          You got {formatScore(quiz.score)} of {questions.length}.
        </h2>
      </div>
    );
  }

  const locked = phase !== 'asking';

  const onText = (e: FormEvent) => {
    e.preventDefault();
    if (!draft.trim()) {
      setError('Write an answer first.');
      return;
    }
    quiz.answerText(draft.trim());
  };

  const onListPick = (e: FormEvent) => {
    e.preventDefault();
    if (!pick) {
      setError('Choose a part first.');
      return;
    }
    quiz.answerTap(pick);
  };

  return (
    <div className="qcard">
      <div className="qcard__head">
        <span className="qcard__meta mono">
          Question {index + 1} of {questions.length} · {LABEL[question.kind]}
        </span>
        <ol className="qprogress" aria-label="Progress">
          {questions.map((_, i) => (
            <li
              key={i}
              className={i === index ? 'is-current' : outcomes[i] ? 'is-done' : ''}
              aria-label={`Question ${i + 1}${i === index ? ', current' : outcomes[i] ? ', answered' : ''}`}
            />
          ))}
        </ol>
      </div>
      <h2 className="qcard__prompt" id="qprompt">
        {question.prompt}
      </h2>

      {question.kind === 'choice' && (
        <div className="choices" role="group" aria-labelledby="qprompt">
          {question.options.map((opt, i) => {
            const revealed = phase === 'answered';
            const alreadyTried = quiz.attempt === 2 && quiz.feedback?.given === opt;
            const state = revealed && i === question.answer ? 'is-right' : quiz.feedback?.given === opt ? 'is-given' : '';
            return (
              <button
                key={opt}
                type="button"
                className={`choice ${state}`}
                disabled={locked || alreadyTried}
                onClick={() => quiz.answerChoice(i)}
              >
                <span className="choice__key mono">{String.fromCharCode(65 + i)}</span>
                {opt}
                {revealed && i === question.answer && <Icon name="check" size={16} strokeWidth={2.4} />}
              </button>
            );
          })}
        </div>
      )}

      {question.kind === 'type' && (
        <form className="type-answer" onSubmit={onText} noValidate>
          <label htmlFor="qtext" className="sr-only">
            Your answer
          </label>
          <textarea
            id="qtext"
            rows={2}
            value={draft}
            disabled={locked}
            placeholder="Your answer, in your own words"
            onChange={(e) => {
              setDraft(e.target.value);
              if (error) setError('');
            }}
            onKeyDown={(e) => {
              if (e.key === 'Enter' && !e.shiftKey) {
                e.preventDefault();
                if (e.nativeEvent.isComposing || e.nativeEvent.keyCode === 229) return;
                e.currentTarget.form?.requestSubmit();
              }
            }}
            aria-invalid={error ? true : undefined}
            aria-describedby={error ? 'qerror' : undefined}
          />
          <button type="submit" className="btn btn--primary" disabled={locked}>
            {phase === 'grading' ? 'Grading…' : 'Check answer'}
          </button>
        </form>
      )}

      {question.kind === 'tap' && (
        <form className="tap-fallback" onSubmit={onListPick} noValidate>
          <span className="caption">Tap a part on the figure, or</span>
          <label htmlFor="qpick" className="sr-only">
            Choose a part
          </label>
          <select
            id="qpick"
            value={pick}
            disabled={locked}
            onChange={(e) => {
              setPick(e.target.value);
              if (error) setError('');
            }}
            aria-invalid={error ? true : undefined}
            aria-describedby={error ? 'qerror' : undefined}
          >
            <option value="">choose from a list…</option>
            {quiz.figure.parts.map((p) => (
              <option key={p.id} value={p.id}>
                {p.name}
              </option>
            ))}
          </select>
          <button type="submit" className="btn btn--secondary" disabled={locked}>
            Check
          </button>
        </form>
      )}

      {error && (
        <p id="qerror" className="caption field-error" role="alert">
          {error}
        </p>
      )}
    </div>
  );
}

/** Feedback, hints and progress, shown beside the figure. */
export function QuizPanel({quiz, onExplore}: {quiz: QuizState; onExplore(): void}) {
  const {question, phase, feedback, hint, questions, outcomes} = quiz;

  return (
    <>
      {phase === 'grading' && (
        <section className="panel feedback" role="status">
          <h2>Grading your answer</h2>
          <span className="typing" aria-hidden="true">
            <span />
            <span />
            <span />
          </span>
        </section>
      )}

      {phase === 'wrong' && feedback && (
        <section className="panel feedback feedback--wrong" aria-live="polite">
          <div className="feedback__title">
            <Icon name="x" size={22} strokeWidth={2.4} />
            <h2>Not quite</h2>
          </div>
          <p>
            You chose <strong>{feedback.given}</strong>. Have another go.
          </p>
          {hint?.state === 'loading' && (
            <div className="answer" role="status" aria-label="Writing a hint">
              <span className="typing" aria-hidden="true">
                <span />
                <span />
                <span />
              </span>
            </div>
          )}
          {hint?.state === 'ready' && (
            <div className="answer">
              <p>{hint.text}</p>
              <WhereChip where={hint.where} verb="hint written" />
            </div>
          )}
          {hint?.state === 'error' && <p className="caption">No hint available right now.</p>}
          <div className="feedback__actions">
            <button type="button" className="btn btn--primary" onClick={quiz.tryAgain}>
              Try again
            </button>
            {!hint && (
              <button type="button" className="btn btn--secondary" onClick={quiz.getHint}>
                Give me a hint
              </button>
            )}
            <button type="button" className="btn btn--ghost" onClick={quiz.showAnswer}>
              Show answer
            </button>
          </div>
        </section>
      )}

      {phase === 'answered' && feedback && question && (
        <section
          className={`panel feedback ${feedback.verdict === 'correct' ? 'feedback--right' : 'feedback--wrong'}`}
          aria-live="polite"
        >
          <div className="feedback__title">
            <Icon name={feedback.verdict === 'correct' ? 'check' : feedback.verdict === 'partly' ? 'half' : 'x'} size={22} strokeWidth={2.4} />
            <h2>{feedback.verdict === 'correct' ? 'Correct' : feedback.verdict === 'partly' ? 'Partly right' : 'Here’s the answer'}</h2>
          </div>
          {feedback.text && (
            // The grader's words are the AI speaking, so they get the probe style and say where they ran.
            <div className="answer">
              <p>{feedback.text}</p>
              {feedback.where && <WhereChip where={feedback.where} verb="graded" />}
            </div>
          )}
          <p>
            {question.kind === 'tap' && feedback.verdict !== 'correct' && (
              <>
                It’s <strong>{quiz.figure.parts.find((p) => p.id === question.answer)?.name}</strong>, highlighted on the
                figure.{' '}
              </>
            )}
            {question.explain}
          </p>
          <button type="button" className="btn btn--primary feedback__next" onClick={quiz.next}>
            {quiz.index + 1 >= questions.length ? 'See your score' : 'Next question'}
            <Icon name="arrowRight" />
          </button>
        </section>
      )}

      {phase === 'done' && (
        <section className="panel feedback" aria-live="polite">
          <h2>
            {formatScore(quiz.score)} of {questions.length} correct
          </h2>
          <p className="muted">
            {quiz.score === questions.length
              ? 'Every one. Come back in a few days to check it sticks.'
              : 'Have another look at the parts you missed, then try again.'}
          </p>
          <div className="feedback__actions">
            <button type="button" className="btn btn--primary" onClick={quiz.restart}>
              Retake quiz
            </button>
            <button type="button" className="btn btn--secondary" onClick={onExplore}>
              Back to explore
            </button>
          </div>
        </section>
      )}

      <section className="panel" aria-labelledby="qlist-title">
        <div className="panel__head">
          <h2 id="qlist-title">This quiz</h2>
          <span className="mono caption">
            {formatScore(quiz.score)} of {outcomes.filter(Boolean).length} correct
          </span>
        </div>
        <ol className="qlist">
          {questions.map((q, i) => {
            const o = outcomes[i];
            return (
              <li key={i} className={i === quiz.index && phase !== 'done' ? 'is-current' : ''}>
                <span className={`qlist__icon qlist__icon--${o ?? 'open'}`} role="img" aria-label={o ? OUTCOME[o] : 'Not answered yet'}>
                  {o === 'correct' || o === 'second' ? <Icon name="check" size={16} strokeWidth={2.4} /> : o === 'missed' ? <Icon name="x" size={14} strokeWidth={2.4} /> : o === 'partly' ? <Icon name="half" size={14} /> : null}
                </span>
                <span className="qlist__text">{q.prompt}</span>
                <span className="mono caption">{o === 'second' ? '2nd try' : LABEL[q.kind].split(' ')[0]}</span>
              </li>
            );
          })}
        </ol>
        <p className="caption">
          Questions were written in the cloud when this figure was built. Typed answers are graded and hints are written on
          your device when Gemini Nano is available, so the quiz keeps working offline.
        </p>
      </section>
    </>
  );
}

const OUTCOME: Record<Outcome, string> = {
  correct: 'Correct',
  second: 'Correct on the second try',
  partly: 'Partly right',
  missed: 'Missed',
};
