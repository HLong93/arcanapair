import { useEffect, useState } from 'react';
import '../styles/guides.css';
import { ChevronDown, Mail, Search } from 'lucide-react';
import { filterHelp, helpArticles, helpCategories, type HelpCategory } from '../data/faq';
import { WaxSealSvg } from '../components/WaxSealSvg';

export function HelpPage() {
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState<HelpCategory>('All');
  const results = filterHelp(query, category);

  function resetFilters() {
    setQuery('');
    setCategory('All');
  }

  useEffect(() => {
    let frame: number;
    function revealArticle() {
      const article = helpArticles.find(({ id }) => `#${id}` === location.hash);
      if (!article) return;
      resetFilters();
      // Wait for the filter reset and for the lazy route to replace the static HTML.
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        const target = document.getElementById(article.id);
        if (target instanceof HTMLDetailsElement) {
          target.open = true;
          target.scrollIntoView({ block: 'start', behavior: 'instant' });
        }
      });
    }
    revealArticle();
    window.addEventListener('hashchange', revealArticle);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener('hashchange', revealArticle);
    };
  }, []);

  function clearArticleHash() {
    if (helpArticles.some(({ id }) => `#${id}` === location.hash)) {
      history.replaceState(history.state, '', location.pathname + location.search);
    }
  }

  return (
    <div className="ap-page-stage ap-guide">
      <div className="ap-help-layout">
        <header>
          <h1>Help Center</h1>
          <p>Find answers about your chart, your privacy and your report.</p>
          <div className="ap-help-controls no-print">
            <label className="ap-help-search">
              <Search size={20} aria-hidden="true" />
              <input type="search" aria-label="Search help articles" placeholder="Try “birth time” or “refund”"
                autoComplete="off" value={query} onChange={event => {
                  clearArticleHash();
                  setQuery(event.target.value);
                }} />
            </label>
            <div className="ap-guide-options" role="group" aria-label="Filter by topic">
              {helpCategories.map(topic => (
                <button type="button" key={topic} aria-pressed={category === topic}
                  onClick={() => { clearArticleHash(); setCategory(topic); }}>
                  {topic}
                </button>
              ))}
            </div>
          </div>
        </header>
        <section className="ap-guide-faq" aria-label="Help articles">
          <p className="ap-help-count no-print" role="status">
            {results.length === 0 ? 'No articles found. Try a different word or topic.' :
              `${results.length} ${results.length === 1 ? 'article' : 'articles'}`}
          </p>
          {results.length === 0 && (
            <button className="ap-btn ap-btn-brass" type="button" onClick={resetFilters}>Show all articles</button>
          )}
          {results.map(({ id, q, a }) => (
            <details key={id} id={id}>
              <summary onClick={event => {
                if (!event.currentTarget.parentElement?.hasAttribute('open')) {
                  history.replaceState(history.state, '', `#${id}`);
                } else if (location.hash === `#${id}`) clearArticleHash();
              }}>
                <span>{q}</span><ChevronDown size={19} aria-hidden="true" />
              </summary>
              <p>{a}</p>
            </details>
          ))}
        </section>
        <aside className="ap-help-contact">
          <WaxSealSvg size={54} variant="crimson" />
          <h2>Still need help?</h2>
          <p>For a report or refund, include your order reference. Leave out birth dates and payment details.</p>
          <a className="ap-help-mail" href="mailto:hello@arcanapair.com"><Mail size={16} aria-hidden="true" /> hello@arcanapair.com</a>
          <a className="ap-hairline-link" href="/legal#refunds">Read the 7-day refund policy</a>
        </aside>
      </div>
    </div>
  );
}
