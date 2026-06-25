import { useCallback, useEffect, useState } from 'react';
import { useI18n } from '../i18n.jsx';
import { useApp } from '../app-context.js';
import { api } from '../api.js';

function Bars({ data }) {
  const entries = Object.entries(data || {}).sort((a, b) => b[1] - a[1]).slice(0, 8);
  const max = Math.max(1, ...entries.map(([, v]) => v));
  if (entries.length === 0) return <p className="hint">—</p>;
  return entries.map(([name, val]) => (
    <div className="bar-row" key={name}>
      <span className="name" title={name}>{name}</span>
      <span className="bar"><span style={{ width: `${(val / max) * 100}%` }} /></span>
      <span className="val">{val}</span>
    </div>
  ));
}

function StatusBadge({ status }) {
  const cls = {
    active: 'badge-active', hidden: 'badge-hidden', rejected: 'badge-rejected', pending: 'badge-pending', new: 'badge-new',
  }[status] || 'badge-hidden';
  return <span className={`badge ${cls}`}>{status}</span>;
}

export default function Admin() {
  const { t, lang, categoryLabel } = useI18n();
  const { user, refreshUser } = useApp();
  const isAdmin = user?.role === 'admin';

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [code, setCode] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  const [tab, setTab] = useState('overview');
  const [summary, setSummary] = useState(null);
  const [users, setUsers] = useState([]);
  const [listings, setListings] = useState([]);
  const [messages, setMessages] = useState([]);
  const [auditLog, setAuditLog] = useState([]);
  const [loadingTab, setLoadingTab] = useState(false);

  const load = useCallback(async (which) => {
    setLoadingTab(true);
    try {
      if (which === 'overview') setSummary(await api.admin.summary());
      else if (which === 'users') setUsers((await api.admin.users()).users || []);
      else if (which === 'listings') setListings((await api.admin.listings()).listings || []);
      else if (which === 'messages') setMessages((await api.admin.messages()).messages || []);
      else if (which === 'audit') setAuditLog((await api.admin.audit()).audit || []);
    } catch {
      // surfaced as empty tab
    } finally {
      setLoadingTab(false);
    }
  }, []);

  useEffect(() => {
    if (isAdmin) load(tab);
  }, [isAdmin, tab, load]);

  async function login(e) {
    e.preventDefault();
    setBusy(true);
    setError('');
    try {
      await api.login({ email, password, token: code });
      await refreshUser();
    } catch {
      setError(t('admin.error'));
    } finally {
      setBusy(false);
    }
  }

  async function setStatus(id, status) {
    await api.admin.setListingStatus(id, status);
    load('listings');
  }

  if (!isAdmin) {
    return (
      <div className="page container">
        <div className="page-head"><h1>{t('admin.loginTitle')}</h1></div>
        <div className="form-card" style={{ maxWidth: 420 }}>
          {error && <div className="alert alert-error">{error}</div>}
          <form onSubmit={login}>
            <div className="field">
              <label>{t('admin.email')}</label>
              <input className="input" type="email" required value={email} onChange={(e) => setEmail(e.target.value)} autoComplete="username" />
            </div>
            <div className="field">
              <label>{t('admin.password')}</label>
              <input className="input" type="password" required value={password} onChange={(e) => setPassword(e.target.value)} autoComplete="current-password" />
            </div>
            <div className="field">
              <label>{t('admin.twofa')}</label>
              <input className="input" inputMode="numeric" pattern="[0-9]*" maxLength={6} required value={code}
                onChange={(e) => setCode(e.target.value.replace(/\D/g, ''))} placeholder="000000" />
              <span className="hint">{t('admin.twofaHint')}</span>
            </div>
            <button className="btn btn-primary btn-block" type="submit" disabled={busy}>
              {busy ? t('common.loading') : t('admin.signIn')}
            </button>
          </form>
        </div>
      </div>
    );
  }

  const tabs = ['overview', 'users', 'listings', 'messages', 'audit'];

  return (
    <div className="page container">
      <div className="page-head" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', flexWrap: 'wrap', gap: 12 }}>
        <h1>{t('admin.title')}</h1>
        <button className="btn btn-ghost btn-sm" type="button" onClick={() => load(tab)}>↻</button>
      </div>

      <div className="tabs">
        {tabs.map((tb) => (
          <button key={tb} type="button" className={`tab ${tab === tb ? 'active' : ''}`} onClick={() => setTab(tb)}>
            {t(`admin.tab.${tb}`)}
          </button>
        ))}
      </div>

      {loadingTab && <p>{t('common.loading')}</p>}

      {tab === 'overview' && summary && (
        <div>
          {summary.storage && !summary.storage.blobConfigured && (
            <div className="alert alert-warn">{t('admin.storageWarning')}</div>
          )}
          <div className="admin-stats">
            <div className="stat-card"><div className="num">{summary.totals.users}</div><div className="lbl">{t('admin.stat.users')}</div></div>
            <div className="stat-card"><div className="num">{summary.totals.listings}</div><div className="lbl">{t('admin.stat.listings')}</div></div>
            <div className="stat-card"><div className="num">{summary.totals.messages}</div><div className="lbl">{t('admin.stat.messages')}</div></div>
            <div className="stat-card"><div className="num">{summary.totals.newMessages}</div><div className="lbl">{t('admin.stat.newMessages')}</div></div>
          </div>

          <div className="kv" style={{ marginTop: 16 }}>
            <div className="kv-card"><h4>{t('admin.listingsByStatus')}</h4><Bars data={summary.listingsByStatus} /></div>
            <div className="kv-card"><h4>{t('admin.sources')}</h4><Bars data={summary.listingsBySource} /></div>
            <div className="kv-card"><h4>{t('admin.countries')}</h4><Bars data={summary.usersByCountry} /></div>
            <div className="kv-card">
              <h4>{t('admin.recentActivity')}</h4>
              {(summary.recentAudit || []).length === 0 ? <p className="hint">{t('admin.empty')}</p> : (
                <ul style={{ margin: 0, paddingInlineStart: 16, fontSize: 13 }}>
                  {summary.recentAudit.map((a) => (
                    <li key={a.id} style={{ marginBottom: 4 }}>
                      <strong>{a.action}</strong> — {a.actor}{' '}
                      <span className="hint">{a.createdAt ? new Date(a.createdAt).toLocaleString(lang) : ''}</span>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </div>
        </div>
      )}

      {tab === 'users' && (
        <div className="table-wrap">
          <table className="data">
            <thead><tr><th>{t('auth.email')}</th><th>{t('auth.name')}</th><th>Status</th><th>{t('admin.sources')}</th><th>{t('footer.contact')}</th><th>{t('card.posted')}</th></tr></thead>
            <tbody>
              {users.length === 0 ? <tr><td colSpan={6}>{t('admin.empty')}</td></tr> : users.map((u) => (
                <tr key={u.id}>
                  <td>{u.email}</td><td>{u.name}</td><td><StatusBadge status={u.status} /></td>
                  <td>{u.source || '—'}</td><td>{u.country || '—'}</td>
                  <td>{u.createdAt ? new Date(u.createdAt).toLocaleDateString(lang) : ''}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {tab === 'listings' && (
        <div className="table-wrap">
          <table className="data">
            <thead><tr><th>{t('post.field.title')}</th><th>{t('post.field.category')}</th><th>{t('post.field.city')}</th><th>{t('post.field.price')}</th><th>Status</th><th>{t('admin.sources')}</th><th></th></tr></thead>
            <tbody>
              {listings.length === 0 ? <tr><td colSpan={7}>{t('admin.empty')}</td></tr> : listings.map((l) => (
                <tr key={l.id}>
                  <td>{l.title}</td>
                  <td>{categoryLabel(l.category)}</td>
                  <td>{l.city}</td>
                  <td>{l.price == null ? t('card.negotiable') : `${Number(l.price).toLocaleString()} ${t('common.mad')}`}</td>
                  <td><StatusBadge status={l.status} /></td>
                  <td>{l.source || '—'}</td>
                  <td style={{ display: 'flex', gap: 6 }}>
                    <button className="btn btn-ghost btn-sm" type="button" onClick={() => setStatus(l.id, 'active')}>{t('admin.action.activate')}</button>
                    <button className="btn btn-ghost btn-sm" type="button" onClick={() => setStatus(l.id, 'hidden')}>{t('admin.action.hide')}</button>
                    <button className="btn btn-ghost btn-sm" type="button" onClick={() => setStatus(l.id, 'rejected')}>{t('admin.action.reject')}</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {tab === 'messages' && (
        <div className="table-wrap">
          <table className="data">
            <thead><tr><th>{t('card.posted')}</th><th>{t('contact.name')}</th><th>{t('contact.email')}</th><th>{t('contact.subject')}</th><th>{t('contact.message')}</th></tr></thead>
            <tbody>
              {messages.length === 0 ? <tr><td colSpan={5}>{t('admin.empty')}</td></tr> : messages.map((m) => (
                <tr key={m.id}>
                  <td>{m.createdAt ? new Date(m.createdAt).toLocaleString(lang) : ''}</td>
                  <td>{m.name || '—'}</td><td>{m.email || '—'}</td><td>{m.subject || '—'}</td>
                  <td style={{ whiteSpace: 'normal', maxWidth: 360 }}>{m.message}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {tab === 'audit' && (
        <div className="table-wrap">
          <table className="data">
            <thead><tr><th>{t('card.posted')}</th><th>Action</th><th>Actor</th><th>{t('admin.sources')}</th><th>{t('admin.countries')}</th></tr></thead>
            <tbody>
              {auditLog.length === 0 ? <tr><td colSpan={5}>{t('admin.empty')}</td></tr> : auditLog.map((a) => (
                <tr key={a.id}>
                  <td>{a.createdAt ? new Date(a.createdAt).toLocaleString(lang) : ''}</td>
                  <td>{a.action}</td><td>{a.actor}</td><td>{a.source || '—'}</td><td>{a.country || '—'}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
