import { useState } from 'react';
import { useI18n, SUPPORTED } from '../i18n.jsx';
import { useApp } from '../app-context.js';

export default function Header() {
  const { t, lang, setLang } = useI18n();
  const { navigate, user, openAuth, openPost, query, setQuery } = useApp();
  const [term, setTerm] = useState(query.q || '');

  function submitSearch(e) {
    e.preventDefault();
    setQuery((q) => ({ ...q, q: term }));
    navigate('/');
  }

  function go(path) {
    return (e) => {
      e.preventDefault();
      navigate(path);
    };
  }

  return (
    <header className="site-header">
      <div className="container header-row">
        <a className="logo" href="/" onClick={go('/')}>
          <img className="mark" src="/favicon.svg" alt="SouqFlex" />
          <span>
            Souq<b>Flex</b>
            <small>{t('brand.tagline')}</small>
          </span>
        </a>

        <form className="header-search" onSubmit={submitSearch} role="search">
          <input
            value={term}
            onChange={(e) => setTerm(e.target.value)}
            placeholder={t('search.placeholder')}
            aria-label={t('search.button')}
          />
          <button type="submit" aria-label={t('search.button')}>🔍</button>
        </form>

        <div className="header-actions">
          <div className="lang-switch" role="group" aria-label={t('footer.language')}>
            {SUPPORTED.map((l) => (
              <button
                key={l.code}
                className={l.code === lang ? 'active' : ''}
                onClick={() => setLang(l.code)}
                type="button"
              >
                {l.code.toUpperCase()}
              </button>
            ))}
          </div>

          {user ? (
            user.role === 'admin' ? (
              <button className="icon-btn" type="button" onClick={() => navigate('/admin')}>
                {t('nav.admin')}
              </button>
            ) : (
              <button className="icon-btn" type="button" onClick={() => navigate('/account')}>
                <span aria-hidden="true">👤</span>{' '}
                <span className="label-hide">{t('nav.account')}</span>
              </button>
            )
          ) : (
            <button className="icon-btn" type="button" onClick={() => openAuth('signIn')}>
              {t('nav.login')}
            </button>
          )}

          <button className="btn btn-accent" type="button" onClick={openPost}>
            +<span className="label-hide"> {t('nav.postAd')}</span>
          </button>
        </div>
      </div>
    </header>
  );
}
