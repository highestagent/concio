import {useEffect, useState} from 'react';
import {findPdfDoc, usePdfDocs} from './lib/pdfStore';
import {findFigure, useUserFigures} from './lib/store';
import {Lab} from './pages/Lab';
import {Lesson} from './pages/Lesson';
import {Library} from './pages/Library';
import {Reader} from './pages/Reader';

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
  useUserFigures(); // re-render when a saved figure changes
  usePdfDocs(); // re-render when an uploaded PDF changes

  if (route === '/lab') return <Lab onHome={() => go('/')} />;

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
  return <Library go={go} />;
}

function NotFound({kind = 'figure'}: {kind?: 'figure' | 'document'}) {
  return (
    <main className="not-found">
      <h1 className="hero-title">That {kind} isn’t here.</h1>
      <p className="muted">It may have been removed from this browser.</p>
      <a href="#/" className="btn btn--primary">
        Back to the library
      </a>
    </main>
  );
}
