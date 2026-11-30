import {lazy, Suspense, useEffect, useState} from 'react';
import {useAuth} from './lib/auth';
import {findPdfDoc, usePdfDocs} from './lib/pdfStore';
import {findFigure, useUserFigures} from './lib/store';
import {Lab} from './pages/Lab';
import {Lesson} from './pages/Lesson';
import {Library} from './pages/Library';
import {Reader} from './pages/Reader';

const Landing = lazy(() => import('./pages/Landing').then((m) => ({default: m.Landing})));

function useHashRoute(): [string, (to: string) => void] {
  const [route, setRoute] = useState(() => location.hash.slice(1) || '/');
  useEffect(() => {
    const onHash = () => {
      setRoute(location.hash.slice(1) || '/');
      window.scrollTo(0, 0);
    };
    window.addEventListener('hashchange', onHash);
    return () => window.removeEventListener('hashchange', onHash);
  }, []);
  return [route, (to) => (location.hash = to)];
}

export function App() {
  const [route, go] = useHashRoute();
  const {user, loading} = useAuth();
  useUserFigures(); // re-render when a saved figure changes
  usePdfDocs(); // re-render when an uploaded PDF changes

  // Normalize `#/` to `#/library` for signed-in users so Back returns to the dashboard.
  useEffect(() => {
    if (!loading && user && (route === '/' || route === '')) {
      window.history.replaceState(null, '', '#/library');
      window.dispatchEvent(new HashChangeEvent('hashchange'));
    }
  }, [loading, user, route]);

  if (route === '/lab') return <Lab onHome={() => go('/library')} />;

  const docMatch = route.match(/^\/doc\/([\w-]+)$/);
  if (docMatch) {
    const doc = findPdfDoc(docMatch[1]);
    if (doc) return <Reader key={doc.id} doc={doc} />;
    return <NotFound kind="document" />;
  }

  const fig = route.match(/^\/fig\/([\w-]+)$/);
  if (fig) {
    const figure = findFigure(fig[1]);
    if (figure) return <Lesson key={figure.id} figure={figure} />;
    return <NotFound kind="figure" />;
  }

  if (route === '/library') return <Library go={go} />;

  if (route === '/welcome') {
    return (
      <Suspense fallback={<LandingFallback />}>
        <Landing go={go} />
      </Suspense>
    );
  }

  if (loading) return <LandingFallback />;
  if (user) return <Library go={go} />;

  return (
    <Suspense fallback={<LandingFallback />}>
      <Landing go={go} />
    </Suspense>
  );
}

function LandingFallback() {
  return (
    <main className="landing-loading" role="status">
      <span className="mono caption">Loading Concio…</span>
    </main>
  );
}

function NotFound({kind = 'figure'}: {kind?: 'figure' | 'document'}) {
  return (
    <main className="not-found">
      <h1 className="hero-title">That {kind} isn’t here.</h1>
      <p className="muted">It may have been removed from this browser.</p>
      <a href="#/library" className="btn btn--primary">
        Back to the library
      </a>
    </main>
  );
}
