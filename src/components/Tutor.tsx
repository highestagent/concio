import {useRef, useState, type FormEvent} from 'react';
import type {Figure, Part} from '../data/types';
import {askTutor, warmUpDeviceModel, type TutorAnswer} from '../lib/ai';
import {webMcpFormAttrs, webMcpParamAttrs, type StageAction} from '../lib/webmcp';
import {WhereChip} from './Chips';
import {Icon} from './Icon';

type Exchange = {question: string} & ({state: 'thinking'} | ({state: 'done'} & TutorAnswer) | {state: 'error'; message: string});

export function Tutor({
  figure,
  part,
  onShowOnFigure,
}: {
  figure: Figure;
  part: Part | null;
  onShowOnFigure?: (action: StageAction) => void;
}) {
  const [draft, setDraft] = useState('');
  const [exchange, setExchange] = useState<Exchange | null>(null);
  const [inputError, setInputError] = useState('');
  const request = useRef(0);
  const onShowRef = useRef(onShowOnFigure);
  onShowRef.current = onShowOnFigure;

  const subject = part ? part.name.split(' · ')[0].toLowerCase() : 'this figure';

  async function sendQuestion(question: string) {
    // Must run inside the click/submit gesture: Chrome only allows the
    // Gemini Nano download after user activation.
    warmUpDeviceModel();
    const id = ++request.current;
    setInputError('');
    setExchange({question, state: 'thinking'});
    try {
      const answer = await askTutor(figure, part, question);
      if (id === request.current) {
        setExchange({question, state: 'done', ...answer});
        if (answer.action?.autoApply) {
          onShowRef.current?.(answer.action);
        }
      }
    } catch (err) {
      if (id === request.current) {
        setExchange({question, state: 'error', message: err instanceof Error ? err.message : String(err)});
        setDraft((cur) => cur || question);
      }
    }
  }

  function onSubmit(e: FormEvent) {
    e.preventDefault();
    const question = draft.trim();
    if (!question) {
      setInputError('Type a question first.');
      return;
    }
    setDraft('');
    void sendQuestion(question);
  }

  return (
    <section className="panel" aria-labelledby="tutor-title">
      <h2 id="tutor-title">Ask about {subject}</h2>

      {exchange && (
        <>
          <p className="tutor__q">{exchange.question}</p>
          {exchange.state === 'thinking' && (
            <div className="answer" role="status" aria-label="The tutor is thinking">
              <span className="typing" aria-hidden="true">
                <span />
                <span />
                <span />
              </span>
            </div>
          )}
          {exchange.state === 'done' && (
            <div className="answer" aria-live="polite">
              <p>{exchange.text}</p>
              <div className="answer__foot">
                <WhereChip where={exchange.where} />
                {exchange.action && onShowOnFigure && (
                  <button
                    type="button"
                    className="show-on-fig-btn"
                    onClick={() => onShowOnFigure(exchange.action!)}
                  >
                    <Icon name={exchange.action.autoApply ? 'check' : 'focus'} size={14} />
                    {exchange.action.label ?? 'Show on figure'}
                  </button>
                )}
              </div>
            </div>
          )}
          {exchange.state === 'error' && (
            <div className="answer answer--error" role="alert">
              <p>
                <strong>No answer this time.</strong> {exchange.message}
              </p>
              <button
                type="button"
                className="btn btn--secondary feedback__next"
                onClick={() => void sendQuestion(exchange.question)}
              >
                Try again
              </button>
            </div>
          )}
        </>
      )}

      <form
        className="ask"
        onSubmit={onSubmit}
        noValidate
        {...webMcpFormAttrs(
          'ask_figure_tutor',
          `Asks Concio's hybrid AI tutor a STEM question grounded in the 3D figure "${figure.title}".`,
        )}
      >
        <label htmlFor="ask-input" className="sr-only">
          Ask a question about {subject}
        </label>
        <input
          id="ask-input"
          name="question"
          type="text"
          value={draft}
          placeholder={part ? 'Ask anything about this part' : 'Ask anything about this figure'}
          onChange={(e) => {
            setDraft(e.target.value);
            if (inputError) setInputError('');
          }}
          aria-invalid={inputError ? true : undefined}
          aria-describedby={inputError ? 'ask-error' : undefined}
          {...webMcpParamAttrs('Question to ask the STEM tutor about the current 3D figure or selected part.')}
        />
        <button type="submit" className="icon-btn icon-btn--solid" aria-label="Send question">
          <Icon name="arrowRight" />
        </button>
      </form>
      {inputError && (
        <p id="ask-error" className="caption field-error field-error--tight" role="alert">
          {inputError}
        </p>
      )}
      <p className="caption">
        Answers use this figure’s checked notes. They run on your device when Gemini Nano is available, and in the cloud
        otherwise.
      </p>
    </section>
  );
}
