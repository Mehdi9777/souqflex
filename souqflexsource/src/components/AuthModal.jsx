import { useState } from 'react';
import { useI18n } from '../i18n.jsx';
import { useApp } from '../app-context.js';
import { api } from '../api.js';

export default function AuthModal() {
  const { t } = useI18n();
  const { auth, closeAuth, setAuthMode, refreshUser, pushToast } = useApp();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  if (!auth.open) return null;
  const isSignUp = auth.mode === 'signUp';

  async function submit(e) {
    e.preventDefault();
    setBusy(true);
    setError('');
    try {
      if (isSignUp) await api.register({ email, password, name });
      else await api.login({ email, password });
      await refreshUser();
      pushToast(isSignUp ? t('auth.created') : t('auth.welcome'), 'ok');
      closeAuth();
    } catch (err) {
      if (err.message === 'email_taken') setError(t('auth.errorExists'));
      else if (err.message === 'weak_password') setError(t('auth.errorWeak'));
      else setError(t('auth.error'));
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="modal-backdrop" onClick={closeAuth}>
      <div className="modal" onClick={(e) => e.stopPropagation()}>
        <button className="modal-x" type="button" onClick={closeAuth} aria-label={t('common.cancel')}>×</button>
        <h3>{isSignUp ? t('auth.signUp') : t('auth.signIn')}</h3>
        <p className="sub">{t('brand.tagline')}</p>

        {error && <div className="alert alert-error">{error}</div>}

        <form onSubmit={submit}>
          {isSignUp && (
            <div className="field">
              <label>{t('auth.name')}</label>
              <input className="input" value={name} onChange={(e) => setName(e.target.value)} autoComplete="name" />
            </div>
          )}
          <div className="field">
            <label>{t('auth.email')}</label>
            <input className="input" type="email" required value={email}
              onChange={(e) => setEmail(e.target.value)} autoComplete="email" />
          </div>
          <div className="field">
            <label>{t('auth.password')}</label>
            <input className="input" type="password" required minLength={8} value={password}
              onChange={(e) => setPassword(e.target.value)} autoComplete={isSignUp ? 'new-password' : 'current-password'} />
          </div>
          <button className="btn btn-primary btn-block" type="submit" disabled={busy}>
            {busy ? t('common.loading') : isSignUp ? t('auth.submitSignUp') : t('auth.submitSignIn')}
          </button>
        </form>

        <p style={{ marginTop: 14, textAlign: 'center', fontSize: 14 }}>
          <button type="button" className="link-btn" style={{ background: 'none', border: 'none', color: 'var(--teal-700)', fontWeight: 600 }}
            onClick={() => { setError(''); setAuthMode(isSignUp ? 'signIn' : 'signUp'); }}>
            {isSignUp ? t('auth.toSignIn') : t('auth.toSignUp')}
          </button>
        </p>
      </div>
    </div>
  );
}
