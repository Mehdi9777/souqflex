import { useEffect, useState } from 'react';
import { useI18n, CATEGORIES, CITIES } from '../i18n.jsx';
import { useApp } from '../app-context.js';
import { api } from '../api.js';
import ListingCard from '../components/ListingCard.jsx';

export default function Home() {
  const { t, categoryLabel } = useI18n();
  const { openPost, query, setQuery, listingsVersion } = useApp();
  const [listings, setListings] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    setLoading(true);
    api
      .listings({ q: query.q, category: query.category, city: query.city })
      .then((d) => { if (active) setListings(d.listings || []); })
      .catch(() => { if (active) setListings([]); })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, [query.q, query.category, query.city, listingsVersion]);

  const hasFilters = Boolean(query.q || query.category || query.city);

  return (
    <div className="page">
      <section className="hero">
        <div className="hero-inner">
          <h1>{t('hero.title')}</h1>
          <p>{t('hero.subtitle')}</p>
          <div className="hero-cta">
            <button className="btn btn-accent" type="button" onClick={openPost}>{t('hero.cta')}</button>
          </div>
        </div>
      </section>

      <section className="section container">
        <h2>{t('categories.title')}</h2>
        <div className="cat-grid">
          {CATEGORIES.map((c) => (
            <button
              key={c.key}
              type="button"
              className={`cat-card ${query.category === c.key ? 'active' : ''}`}
              onClick={() => setQuery((q) => ({ ...q, category: q.category === c.key ? '' : c.key }))}
            >
              <div className="cat-emoji">{c.icon}</div>
              <div className="cat-name">{categoryLabel(c.key)}</div>
            </button>
          ))}
        </div>
      </section>

      <section className="section container">
        <div className="section-head">
          <h2>{hasFilters ? t('listings.results') : t('listings.latest')}</h2>
          <div className="filters">
            <select className="select" value={query.city} onChange={(e) => setQuery((q) => ({ ...q, city: e.target.value }))}>
              <option value="">{t('filter.allCities')}</option>
              {CITIES.map((c) => (<option key={c} value={c}>{c}</option>))}
            </select>
            {hasFilters && (
              <button className="btn btn-ghost btn-sm" type="button" onClick={() => setQuery({ q: '', category: '', city: '' })}>
                {t('filter.clear')}
              </button>
            )}
          </div>
        </div>

        {loading ? (
          <p>{t('common.loading')}</p>
        ) : listings.length === 0 ? (
          <div className="form-card" style={{ textAlign: 'center' }}>
            <p style={{ fontWeight: 600, margin: '0 0 4px' }}>{t('listings.empty')}</p>
            <p style={{ color: 'var(--slate)', margin: '0 0 14px' }}>{t('listings.emptyHint')}</p>
            <button className="btn btn-accent" type="button" onClick={openPost}>{t('hero.cta')}</button>
          </div>
        ) : (
          <div className="listing-grid">
            {listings.map((l) => (<ListingCard key={l.id} listing={l} />))}
          </div>
        )}
      </section>
    </div>
  );
}
