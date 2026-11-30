import {useMemo, useRef, useState} from 'react';
import {AccountMenu} from '../components/AccountMenu';
import {NanoChip, NetworkChip} from '../components/Chips';
import {GoogleMark, Icon} from '../components/Icon';
import {LandingStage3D} from '../components/LandingStage3D';
import {Thumb} from '../components/Thumb';
import {VERIFIED} from '../data/catalog';
import {getShowcaseItems, type HeroSpecimenId} from '../data/showcase';
import {clearAuthError, markGuestMode, signInWithGoogle, useAuth} from '../lib/auth';

export function Landing({go}: {go(to: string): void}) {
  const {user, busy, error} = useAuth();
  const showcase = useMemo(() => getShowcaseItems(), []);
  const heroItems = useMemo(
    () => showcase.filter((item): item is typeof item & {heroSpecimen: HeroSpecimenId} => Boolean(item.heroSpecimen)),
    [showcase],
  );
  const [activeId, setActiveId] = useState<HeroSpecimenId>(heroItems[0]?.heroSpecimen ?? 'human-heart');
  const heroStageWrapRef = useRef<HTMLDivElement>(null);

  const activeItem = heroItems.find((item) => item.heroSpecimen === activeId) ?? heroItems[0];

  const handleGoogleSignIn = async () => {
    const signedIn = await signInWithGoogle();
    if (signedIn) go('/library');
  };

  const handleGuestEntry = () => {
    markGuestMode();
    go('/library');
  };

  return (
    <div className="app">
      <header className="topbar topbar--landing">
        <div className="topbar__left">
          <a href="#/" className="wordmark">
            Concio
          </a>
          <span className="divider-v" aria-hidden="true" />
          <span className="mono caption topbar__tag">Interactive 3D STEM Atlas</span>
        </div>
        <div className="topbar__right">
          <NetworkChip />
          <NanoChip />
          <a href="#/library" className="btn--ghost mono landing-nav-link" onClick={() => markGuestMode()}>
            {VERIFIED.length} plates
          </a>
          <AccountMenu />
        </div>
      </header>

      <main className="landing">
        {/* Hero: Editorial pitch + live interactive Three.js 3D stage */}
        <section className="landing-hero" aria-labelledby="landing-title">
          <div className="landing-hero__copy">
            <span className="mono landing-eyebrow">
              {VERIFIED.length} VERIFIED 3D PLATES · HYBRID ON-DEVICE &amp; CLOUD AI
            </span>
            <h1 id="landing-title" className="landing-title">
              See science in 3D. Take it apart. Make it stick.
            </h1>
            <p className="landing-sub muted">
              Dissect organs, spin molecules, slice planetary interiors, or drop a textbook PDF to get grilled by Gemini
              — synced to your Google account across devices.
            </p>

            <div className="landing-cta">
              {user ? (
                <a href="#/library" className="btn btn--primary landing-cta__primary">
                  Open your dashboard
                  <Icon name="arrowRight" size={16} />
                </a>
              ) : (
                <button
                  type="button"
                  className="btn btn--primary btn--google landing-cta__primary"
                  disabled={busy}
                  onClick={() => void handleGoogleSignIn()}
                >
                  <GoogleMark size={18} />
                  <span>{busy ? 'Signing in with Google…' : 'Continue with Google'}</span>
                </button>
              )}

              <button type="button" className="btn btn--secondary" onClick={handleGuestEntry}>
                {user ? 'Explore 56 plates' : 'Try as guest'}
                <Icon name="arrowRight" size={16} />
              </button>
            </div>

            {error && (
              <div className="build-error build-error--input landing-auth-error" role="alert">
                <span>{error}</span>
                <button
                  type="button"
                  className="btn--ghost"
                  onClick={clearAuthError}
                >
                  Dismiss
                </button>
              </div>
            )}

            <p className="mono caption landing-cta__note">
              {user
                ? `Signed in as ${user.displayName || user.email} · Custom 3D figures, quiz scores, and PDF grill notes sync automatically.`
                : 'Sign in with Google to save custom 3D builds, quiz progress, and PDF study notes in Firestore.'}
            </p>

            {activeItem && (
              <div className="landing-spotlight">
                <div className="landing-spotlight__meta">
                  <span className="mono caption">CURRENT SPECIMEN</span>
                  <strong>{activeItem.figure.title}</strong>
                  <span className="muted">{activeItem.caption}</span>
                </div>
                <a href={`#/fig/${activeItem.id}`} className="btn--ghost mono landing-spotlight__link">
                  Inspect {activeItem.figure.parts.length} parts →
                </a>
              </div>
            )}
          </div>

          <div ref={heroStageWrapRef} className="landing-hero__stage">
            {activeItem && (
              <LandingStage3D
                activeId={activeItem.heroSpecimen}
                figure={activeItem.figure}
                hook={activeItem.hook}
              />
            )}

            <div className="landing-switcher" role="group" aria-label="Switch 3D hero specimen">
              {heroItems.map((item) => {
                const active = item.heroSpecimen === activeId;
                return (
                  <button
                    key={item.id}
                    type="button"
                    className="switcher-pill"
                    aria-pressed={active}
                    onClick={() => setActiveId(item.heroSpecimen)}
                  >
                    {item.shortLabel ?? item.figure.title}
                  </button>
                );
              })}
            </div>
          </div>
        </section>

        {/* Catchy Topics Grid with Thumbnails & Captions */}
        <section className="landing-topics" aria-labelledby="topics-title">
          <div className="subchapter-head">
            <div className="subchapter-head__title-group">
              <span className="mono subchapter-head__tag">CURATED SPECIMENS · PICK A PLATE</span>
              <h2 id="topics-title" className="landing-section-title">
                Catchy topics you can pull apart right now
              </h2>
            </div>
            <a href="#/library" className="btn--ghost mono subchapter-head__only" onClick={() => markGuestMode()}>
              Browse all {VERIFIED.length} verified plates →
            </a>
          </div>

          <ul className="topic-grid">
            {showcase.map((item) => {
              const isHero = Boolean(item.heroSpecimen);
              const isSelected = item.heroSpecimen === activeId;
              return (
                <li key={item.id} className="topic-grid__item">
                  <article className={`topic-card${isSelected ? ' is-previewing' : ''}`}>
                    <a href={`#/fig/${item.id}`} className="topic-card__link" aria-label={`${item.hook} — ${item.figure.title}`}>
                      <div className={`topic-card__art ${item.figure.thumbnail ? 'topic-card__art--render' : ''}`}>
                        <Thumb figure={item.figure} lazy />
                        <span className="mono plate__badge">
                          {item.figure.modelUrl ? 'PBR 3D' : isHero ? '3D HERO' : item.figure.subject.toUpperCase()}
                        </span>
                      </div>
                      <header className="topic-card__head">
                        <span className="mono plate__fig">
                          FIG. {String(item.figure.number).padStart(2, '0')} · {item.figure.subject.toUpperCase()}
                        </span>
                        <h3 className="topic-card__hook">{item.hook}</h3>
                        <span className="mono caption">{item.figure.title}</span>
                      </header>
                      <p className="topic-card__caption">{item.caption}</p>
                    </a>

                    <footer className="topic-card__foot mono">
                      <span>
                        {item.figure.parts.length} parts · {item.figure.questions?.length ?? 0} quiz Qs
                      </span>
                      <div className="topic-card__actions">
                        {item.heroSpecimen && (
                          <button
                            type="button"
                            className="topic-preview-btn"
                            aria-pressed={isSelected}
                            onClick={() => {
                              setActiveId(item.heroSpecimen!);
                              heroStageWrapRef.current?.scrollIntoView({behavior: 'smooth', block: 'center'});
                            }}
                          >
                            {isSelected ? 'In 3D view' : 'Preview 3D'}
                          </button>
                        )}
                        <a href={`#/fig/${item.id}`} className="topic-open-link">
                          Explore →
                        </a>
                      </div>
                    </footer>
                  </article>
                </li>
              );
            })}
          </ul>
        </section>

        {/* Three Pillars */}
        <section className="landing-pillars" aria-label="How Concio works">
          <article className="pillar-card">
            <span className="mono pillar-card__num">01 · SPATIAL FIRST</span>
            <h2 className="pillar-card__title">Pull apart &amp; cross-section</h2>
            <p className="muted flush">
              Explode assemblies, slice along X/Y/Z axes, isolate individual parts, and ask an AI tutor grounded in
              checked textbook notes.
            </p>
          </article>
          <article className="pillar-card">
            <span className="mono pillar-card__num">02 · HYBRID AI</span>
            <h2 className="pillar-card__title">Cloud builds, on-device study</h2>
            <p className="muted flush">
              Gemini generates new 3D scenes in the cloud via Firebase AI Logic; Gemini Nano grades quizzes and grills
              PDFs right in Chrome.
            </p>
          </article>
          <article className="pillar-card">
            <span className="mono pillar-card__num">03 · SYNCED BENCH</span>
            <h2 className="pillar-card__title">Saved to your Google account</h2>
            <p className="muted flush">
              Every custom 3D figure, quiz score, and PDF grill takeaway syncs in real time with Cloud Firestore.
            </p>
          </article>
        </section>
      </main>
    </div>
  );
}
