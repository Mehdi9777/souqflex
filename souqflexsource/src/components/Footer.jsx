import { useI18n, SUPPORTED } from '../i18n.jsx';
import { useApp } from '../app-context.js';

export default function Footer() {
  const { t, lang, setLang } = useI18n();
  const { navigate } = useApp();
  const year = new Date().getFullYear();

  function go(path) {
    return (e) => {
      e.preventDefault();
      navigate(path);
    };
  }

  return (
    <footer className="site-footer">
      <div className="footer-inner">
        <div className="footer-brand">
          <div className="logo">
            <img className="mark" src="/favicon.svg" alt="SouqFlex" />
            <span>
              Souq<b style={{ color: '#fff' }}>Flex</b>
            </span>
          </div>
          <p>{t('footer.tagline')}</p>
        </div>

        <div>
          <h4>{t('footer.links')}</h4>
          <a href="/contact" onClick={go('/contact')}>{t('footer.contact')}</a>
          <a href="/privacy" onClick={go('/privacy')}>{t('footer.privacy')}</a>
          <a href="/terms" onClick={go('/terms')}>{t('footer.terms')}</a>
        </div>

        <div>
          <h4>{t('footer.language')}</h4>
          <div className="footer-lang">
            {SUPPORTED.map((l) => (
              <button
                key={l.code}
                type="button"
                className={l.code === lang ? 'active' : ''}
                onClick={() => setLang(l.code)}
              >
                {l.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="footer-bottom">
        © {year} SouqFlex — {t('footer.rights')} &nbsp;·&nbsp; {t('footer.disclaimer')}
      </div>
    </footer>
  );
}
