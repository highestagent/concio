import {useRef, useState, type FormEvent} from 'react';
import {AccountMenu} from '../components/AccountMenu';
import {Icon} from '../components/Icon';
import {buildLog, sceneProvider} from '../lib/ai';
import {STAGE_CAPABILITIES, whenThreeLiveReady, type ThreeLiveElement} from '../lib/threeLive';
import {useFullscreen} from '../lib/useFullscreen';

const STARTER_SCENE = `// Empty stage. Build the requested figure here.
scene.add(new THREE.HemisphereLight(0xffffff, 0xdfe5e2, 1.1));
const key = new THREE.DirectionalLight(0xffffff, 1.6);
key.position.set(2, 3, 4);
scene.add(key);
`;

/**
 * Spike page (#/lab): proves the cloud build path end to end.
 * Gemini, through Firebase AI Logic, writes a Three.js scene; three-live
 * compiles it in its sandbox, repairs once on failure, then swaps it in.
 */
export function Lab({onHome}: {onHome(): void}) {
  const ref = useRef<ThreeLiveElement | null>(null);
  const stageWrapRef = useRef<HTMLDivElement | null>(null);
  const {isFullscreen, toggle: toggleFullscreen} = useFullscreen(stageWrapRef, {shortcutKey: 'f'});
  const [prompt, setPrompt] = useState('A ball-and-stick model of methane (CH4): one carbon and four hydrogens at tetrahedral angles. Name each mesh Carbon, Hydrogen_1..4, Bond_1..4.');
  const [state, setState] = useState<{kind: 'idle' | 'busy' | 'done' | 'error'; message?: string; ms?: number}>({kind: 'idle'});

  async function onBuild(e: FormEvent) {
    e.preventDefault();
    const el = ref.current;
    if (!el || !prompt.trim()) return;
    setState({kind: 'busy'});
    const started = performance.now();
    const logStart = buildLog.length;
    try {
      await whenThreeLiveReady();
      el.aiProvider = sceneProvider;
      if (!el.editScene) throw new Error('three-live AI plugin is not loaded.');
      // editScene edits an existing script, so start from a lit, empty stage.
      await el.executeScript(STARTER_SCENE);
      const result = await el.editScene(prompt.trim());
      const ms = Math.round(performance.now() - started);
      const calls = buildLog.slice(logStart).map((c) => `${c.model} ${(c.ms / 1000).toFixed(1)}s${c.ok ? '' : ' ✕'}`);
      setState(
        result.applied
          ? {
              kind: 'done',
              ms,
              message: `${result.code?.length ?? 0} characters · ${result.repairs ?? 0} repairs · calls: ${calls.join(', ')}`,
            }
          : {kind: 'error', ms, message: `${result.error ?? 'Not applied.'} · calls: ${calls.join(', ')}`},
      );
    } catch (err) {
      setState({kind: 'error', message: err instanceof Error ? err.message : String(err)});
    }
  }

  return (
    <div className="app">
      <header className="topbar">
        <div className="topbar__left">
          <button type="button" className="wordmark" onClick={onHome}>
            Concio
          </button>
          <span className="divider-v" aria-hidden="true" />
          <h1 className="fig-title">Lab · cloud build test</h1>
        </div>
        <div className="topbar__right">
          <AccountMenu />
        </div>
      </header>
      <main className="lesson">
        <section className="lesson__stage-col">
          <div ref={stageWrapRef} className={`stage${isFullscreen ? ' stage--fullscreen' : ''}`}>
            <three-live
              ref={(n: HTMLElement | null) => {
                ref.current = n as ThreeLiveElement | null;
              }}
              capabilities={STAGE_CAPABILITIES}
              camera-controls=""
              tone-mapping="neutral"
            />
            <div className="stage__tools">
              <button
                type="button"
                className="icon-btn icon-btn--sm"
                aria-label={isFullscreen ? 'Exit full screen' : 'Enter full screen'}
                onClick={toggleFullscreen}
              >
                <Icon name={isFullscreen ? 'collapse' : 'expand'} />
              </button>
            </div>
            {state.kind === 'busy' && (
              <div className="stage__status" role="status">
                Gemini is writing the scene…
              </div>
            )}
          </div>
        </section>
        <aside className="lesson__aside">
          <form className="panel" onSubmit={onBuild}>
            <h2>Describe a figure</h2>
            <label htmlFor="lab-prompt" className="sr-only">
              Scene description
            </label>
            <textarea
              id="lab-prompt"
              rows={6}
              value={prompt}
              onChange={(e) => setPrompt(e.target.value)}
              className="lab-textarea"
            />
            <button type="submit" className="btn btn--primary" disabled={state.kind === 'busy'}>
              Build with Gemini
            </button>
            {state.kind === 'done' && (
              <p className="caption" role="status">
                Built in {state.ms} ms · {state.message}
              </p>
            )}
            {state.kind === 'error' && (
              <p className="caption field-error" role="alert">
                {state.message}
              </p>
            )}
          </form>
        </aside>
      </main>
    </div>
  );
}
