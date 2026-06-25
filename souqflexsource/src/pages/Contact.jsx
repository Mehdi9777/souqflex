import { useState } from 'react';
import { useI18n } from '../i18n.jsx';
import { useApp } from '../app-context.js';
import { api } from '../api.js';

export default function Contact() {
  const { t } = useI18n();
  const { user } = useApp();
  const [name, setName] = useState(user?.name || '');
  const [email, setEmail] = useState(user?.email || '');
  const [subject, setSubject] = useState('');
  const [message, setMessage] = useState('');
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState(false);
  const [error, setError] = useState('');

  async function submit(e) {
    e.preventDefault();
    setBusy(true);
    setError('');
    try {
      await api.submitMessage({ name, email, subject, message });
      setDone(true);
    } catch {
      setError(t('contact.error'));
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="page container">
      <div className="page-head">
        <h1>{t('contact.title')}</h1>
        <p>{t('contact.subtitle')}</p>
      </div>
      <div className="form-card" style={{ maxWidth: 560 }}>
        {done ? (
          <div className="alert alert-ok">{t('contact.success')}</div>
        ) : (
          <form onSubmit={submit}>
            {error && <div className="alert alert-error">{error}</div>}
            <div className="field-row">
              <div className="field">
                <label>{t('contact.name')}</label>
                <input className="input" value={name} onChange={(e) => setName(e.target.value)} />
              </div>
              <div className="field">
                <label>{t('contact.email')}</label>
                <input className="input" type="email" required value={email} onChange={(e) => setEmail(e.target.value)} />
              </div>
            </div>
            <div className="field">
              <label>{t('contact.subject')}</label>
              <input className="input" value={subject} onChange={(e) => setSubject(e.target.value)} />
            </div>
            <div className="field">
              <label>{t('contact.message')}</label>
              <textarea rows={5} required value={message} onChange={(e) => setMessage(e.target.value)} />
            </div>
            <button className="btn btn-primary" type="submit" disabled={busy}>
              {busy ? t('common.loading') : t('contact.send')}
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
