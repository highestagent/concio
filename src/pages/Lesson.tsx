import {useCallback, useEffect, useMemo, useRef, useState} from 'react';
import {AccountMenu} from '../components/AccountMenu';
import {NanoChip, NetworkChip, VerifiedChip} from '../components/Chips';
import {Icon} from '../components/Icon';
import {QuestionCard, QuizPanel, useQuiz} from '../components/Quiz';
import {Stage} from '../components/Stage';
import {Tutor} from '../components/Tutor';
import type {Figure} from '../data/types';
import type {Box} from '../lib/gltfBounds';
import {updateFigure} from '../lib/store';
import type {ThreeLiveElement} from '../lib/threeLive';
import {useFullscreen} from '../lib/useFullscreen';
import {
  applyStageAction,
  createStageTools,
  useWebMcpTools,
  type LessonStageEnv,
  type StageAction,
  type StageController,
} from '../lib/webmcp';

type Mode = 'explore' | 'steps' | 'quiz';

const NONE: string[] = [];

export function Lesson({figure}: {figure: Figure}) {
  const workbenchRef = useRef<HTMLElement>(null);
  const stageCtrlRef = useRef<StageController | null>(null);
  const {isFullscreen, toggle: toggleFullscreen} = useFullscreen(workbenchRef, {shortcutKey: 'f'});
  const [inspectorOpen, setInspectorOpen] = useState(true);
  const [mode, setMode] = useState<Mode>('explore');
  const [selected, setSelected] = useState<string | null>(figure.parts[0]?.id ?? null);
  const [showLabels, setShowLabels] = useState(true);
  const [layersOn, setLayersOn] = useState<Record<string, boolean>>(() =>
    Object.fromEntries((figure.layers ?? []).map((l) => [l.label, true])),
  );
  const [separateInput, setSeparateInput] = useState(0);
  const [separate, setSeparate] = useState(0);
  const [isolate, setIsolate] = useState(false);
  const [sliceAxis, setSliceAxis] = useState<'off' | 'x' | 'y' | 'z'>('off');
  const [slicePos, setSlicePos] = useState(0);
  const [sceneBounds, setSceneBounds] = useState<Box | null>(null);
  const snapTimerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (snapTimerRef.current !== null) window.clearTimeout(snapTimerRef.current);
    };
  }, []);

  // Clearing part selection also exits Isolate so the button never locks pressed+disabled.
  useEffect(() => {
    if (!selected && isolate) setIsolate(false);
  }, [selected, isolate]);

  const sliceRange = useMemo(() => {
    if (sliceAxis === 'off' || !sceneBounds) return {min: -1.8, max: 1.8, step: 0.05, mid: 0};
    const idx = sliceAxis === 'x' ? 0 : sliceAxis === 'y' ? 1 : 2;
    const lo = sceneBounds.min[idx];
    const hi = sceneBounds.max[idx];
    const span = Math.max(0.4, hi - lo);
    const pad = span * 0.06;
    const min = Number((lo - pad).toFixed(2));
    const max = Number((hi + pad).toFixed(2));
    const step = Math.max(0.01, Number((span / 80).toPrecision(2)));
    const mid = Number(((lo + hi) / 2).toFixed(2));
    return {min, max, step, mid};
  }, [sliceAxis, sceneBounds]);

  // Re-running the scene is cheap but not free: settle the slider first.
  useEffect(() => {
    const t = window.setTimeout(() => setSeparate(separateInput / 100), figure.modelUrl ? 16 : 140);
    return () => window.clearTimeout(t);
  }, [separateInput, figure.modelUrl]);

  const hidden = useMemo(() => {
    const layerHidden = (figure.layers ?? []).filter((l) => !layersOn[l.label]).flatMap((l) => l.meshes);
    if (!isolate || !selected) return layerHidden;
    const isolated = figure.parts.filter((p) => p.id !== selected).flatMap((p) => p.meshes);
    return Array.from(new Set([...layerHidden, ...isolated]));
  }, [figure.layers, figure.parts, layersOn, isolate, selected]);

  const quizzing = mode === 'quiz';
  const sectionPlane = quizzing || sliceAxis === 'off' ? 'none' : `${sliceAxis}:${slicePos}`;

  const part = figure.parts.find((p) => p.id === selected) ?? null;
  const quiz = useQuiz(figure);
  const hasQuiz = (figure.questions?.length ?? 0) > 0;
  const {answerTap} = quiz;
  const onPickPart = useCallback(
    (id: string | null) => {
      if (quizzing) {
        if (id) answerTap(id);
      } else setSelected(id);
    },
    [quizzing, answerTap],
  );

  // Generated figures get a real snapshot for the library the first time they load.
  const onLoaded = useCallback(
    (el: ThreeLiveElement) => {
      if (figure.verified || figure.thumbnail) return;
      if (snapTimerRef.current !== null) window.clearTimeout(snapTimerRef.current);
      snapTimerRef.current = window.setTimeout(() => {
        snapTimerRef.current = null;
        void snapshot(el).then((shot) => {
          if (shot) updateFigure(figure.id, {thumbnail: shot});
        });
      }, 600);
    },
    [figure.id, figure.verified, figure.thumbnail],
  );

  const stageEnv: LessonStageEnv = {
    figure,
    mode,
    selectedPartId: selected,
    isolate,
    showLabels,
    separatePercent: separateInput,
    sliceAxis,
    slicePos,
    layersOn,
    sceneBounds,
    stageRef: stageCtrlRef,
    setMode,
    setSelectedPartId: setSelected,
    setIsolate,
    setShowLabels,
    setSeparatePercent: setSeparateInput,
    setSliceAxis,
    setSlicePos,
    setLayersOn,
  };

  useWebMcpTools(createStageTools(stageEnv));

  const onShowOnFigure = useCallback(
    (action: StageAction) => {
      applyStageAction(stageEnv, action);
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [figure, mode, selected, isolate, showLabels, separateInput, sliceAxis, slicePos, layersOn, sceneBounds],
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
            / {figure.subject} /
          </nav>
          <h1 className="fig-title">
            Fig. {String(figure.number).padStart(2, '0')} — {figure.title}
          </h1>
          <VerifiedChip verified={figure.verified} />
        </div>
        <div className="modes" role="group" aria-label="Mode">
          {(['explore', 'steps', 'quiz'] as const).map((m) => (
            <button
              key={m}
              type="button"
              aria-pressed={mode === m}
              onClick={() => setMode(m)}
              disabled={m === 'steps' || (m === 'quiz' && !hasQuiz)}
              title={m === 'steps' ? 'Coming next' : m === 'quiz' && !hasQuiz ? 'No quiz for this figure yet' : undefined}
            >
              {m[0].toUpperCase() + m.slice(1)}
            </button>
          ))}
        </div>
        <div className="topbar__right">
          <NetworkChip />
          <NanoChip />
          <AccountMenu />
        </div>
      </header>

      <main
        ref={workbenchRef}
        className={`lesson${isFullscreen ? ' lesson--fullscreen' : ''}${
          isFullscreen && !quizzing && !inspectorOpen ? ' lesson--stage-only' : ''
        }`}
      >
        <section className="lesson__stage-col" aria-label={quizzing ? 'Quiz question and figure' : '3D figure'}>
          {quizzing && <QuestionCard quiz={quiz} />}
          <Stage
            figure={figure}
            hidden={quizzing ? NONE : hidden}
            separate={quizzing ? 0 : separate}
            selectedPartId={quizzing ? quiz.highlight : selected}
            // Labels would give the answers away during a quiz.
            showLabels={quizzing ? false : showLabels}
            sectionPlane={sectionPlane}
            isFullscreen={isFullscreen}
            inspectorOpen={quizzing ? true : inspectorOpen}
            onToggleLabels={() => setShowLabels((v) => !v)}
            onToggleFullscreen={toggleFullscreen}
            onToggleInspector={!quizzing ? () => setInspectorOpen((v) => !v) : undefined}
            onPickPart={onPickPart}
            onLoaded={onLoaded}
            onBoundsChange={setSceneBounds}
            controllerRef={stageCtrlRef}
            captionNote={quizzing ? 'Labels hidden during the quiz' : undefined}
          />
          {!quizzing && (
          <div className="controls">
            <div className="slider">
              <div className="slider__head">
                <label htmlFor="separate">Separate parts</label>
                <span className="mono muted">{separateInput}%</span>
              </div>
              <input
                id="separate"
                type="range"
                min={0}
                max={100}
                value={separateInput}
                onChange={(e) => setSeparateInput(Number(e.target.value))}
              />
              <div className="ruler" aria-hidden="true" />
            </div>
            <div className="slice-bar">
              <div className="slice-bar__head">
                <span className="slice-bar__label">
                  <Icon name="slice" size={15} />
                  Cross-section
                </span>
                <div className="slice-axes" role="group" aria-label="Cross-section axis">
                  {(['off', 'x', 'y', 'z'] as const).map((ax) => (
                    <button
                      key={ax}
                      type="button"
                      className="slice-btn"
                      aria-pressed={sliceAxis === ax}
                      onClick={() => {
                        setSliceAxis(ax);
                        if (ax === 'off') {
                          setSlicePos(0);
                        } else if (sceneBounds) {
                          const idx = ax === 'x' ? 0 : ax === 'y' ? 1 : 2;
                          setSlicePos(Number(((sceneBounds.min[idx] + sceneBounds.max[idx]) / 2).toFixed(2)));
                        } else {
                          setSlicePos(0);
                        }
                      }}
                    >
                      {ax === 'off' ? 'Off' : ax.toUpperCase()}
                    </button>
                  ))}
                </div>
              </div>
              {sliceAxis !== 'off' && (
                <div className="slice-bar__slider">
                  <label htmlFor="slice-pos" className="sr-only">
                    Slice position along {sliceAxis.toUpperCase()} axis
                  </label>
                  <input
                    id="slice-pos"
                    type="range"
                    min={sliceRange.min}
                    max={sliceRange.max}
                    step={sliceRange.step}
                    value={Math.min(sliceRange.max, Math.max(sliceRange.min, slicePos))}
                    onChange={(e) => setSlicePos(Number(e.target.value))}
                  />
                  <span className="mono caption">{slicePos.toFixed(2)}</span>
                </div>
              )}
            </div>
            {figure.layers && figure.layers.length > 0 && (
              <fieldset className="toggles">
                <legend>Show</legend>
                {figure.layers.map((layer) => (
                  <label key={layer.label} className="toggle">
                    <input
                      type="checkbox"
                      checked={layersOn[layer.label] ?? true}
                      onChange={(e) => setLayersOn((s) => ({...s, [layer.label]: e.target.checked}))}
                    />
                    {layer.label}
                  </label>
                ))}
              </fieldset>
            )}
          </div>
          )}
          {!figure.verified && !quizzing && (
            <p className="caption unreviewed-note">
              Built by Gemini{figure.builtWith ? ` (${figure.builtWith})` : ''} from “{figure.prompt}”. It passed an automatic
              geometry check, but no person has reviewed the science yet.
            </p>
          )}
        </section>

        <aside className="lesson__aside" aria-label={quizzing ? 'Quiz feedback and progress' : 'Figure details'}>
          {quizzing ? (
            <QuizPanel quiz={quiz} onExplore={() => setMode('explore')} />
          ) : (
          <>
          <section className="panel panel--tight" aria-labelledby="parts-title">
            <div className="panel__head panel__head--parts">
              <h2 id="parts-title">Parts</h2>
              <div className="parts__tools">
                <button
                  type="button"
                  className="isolate-btn"
                  aria-pressed={isolate}
                  disabled={!part}
                  title={part ? 'Show only the selected part' : 'Select a part to isolate'}
                  onClick={() => setIsolate((v) => !v)}
                >
                  <Icon name="focus" size={14} />
                  Isolate
                </button>
                <span className="mono caption">{figure.parts.length}</span>
              </div>
            </div>
            <ol className="parts">
              {figure.parts.map((p, i) => (
                <li key={p.id}>
                  <button
                    type="button"
                    className="part"
                    aria-current={p.id === selected ? 'true' : undefined}
                    onClick={() => setSelected(p.id === selected ? null : p.id)}
                  >
                    <span className="part__num">{i + 1}</span>
                    <span className="part__name">{p.name}</span>
                    {p.hint && <span className="part__hint">{p.hint}</span>}
                  </button>
                </li>
              ))}
            </ol>
          </section>

          {part && (
            <section className="panel" aria-labelledby="part-title" key={part.id}>
              <h2 id="part-title">{part.name}</h2>
              {part.facts && part.facts.length > 0 && (
                <dl className="facts">
                  {part.facts.map((f) => (
                    <div key={f.label}>
                      <dt>{f.label}</dt>
                      <dd>{f.value}</dd>
                    </div>
                  ))}
                </dl>
              )}
              <p className="muted flush">
                {part.notes}
              </p>
            </section>
          )}

          <Tutor figure={figure} part={part} onShowOnFigure={onShowOnFigure} />
          </>
          )}
        </aside>
      </main>
    </div>
  );
}

/** Small JPEG of the current view for the library card. */
async function snapshot(el: ThreeLiveElement): Promise<string | null> {
  try {
    const full = el.toDataURL?.('image/png');
    if (!full) return null;
    const img = new Image();
    img.src = full;
    await img.decode();
    const canvas = document.createElement('canvas');
    canvas.width = 320;
    canvas.height = 168;
    const ctx = canvas.getContext('2d');
    if (!ctx || !img.naturalWidth) return null;
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, 320, 168);
    const scale = Math.min(320 / img.naturalWidth, 168 / img.naturalHeight) * 1.15;
    const w = img.naturalWidth * scale;
    const h = img.naturalHeight * scale;
    ctx.drawImage(img, (320 - w) / 2, (168 - h) / 2, w, h);
    return canvas.toDataURL('image/jpeg', 0.82);
  } catch {
    return null;
  }
}
