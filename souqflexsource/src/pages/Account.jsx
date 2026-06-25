import { useEffect, useState } from 'react';
import { useI18n } from '../i18n.jsx';
import { useApp } from '../app-context.js';
import { api } from '../api.js';

function StatusBadge({ status }) {
  const cls = {
    active: 'badge-active',
    hidden: 'badge-hidden',
    rejected: 'badge-rejected',
    pending: 'badge-pending',
  }[status] || 'badge-hidden';
  return <span className={`badge ${cls}`}>{status}</span>;
}

export default function Account() {
  const { t, lang, categoryLabel } = useI18n();
  const { user, openPost, openAuth, logout } = useApp();
  const [listings, setListings] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user) {
      setLoading(false);
      return undefined;
    }
    let active = true;
    setLoading(true);
    api
      .accountListings()
      .then((d) => { if (active) setListings(d.listings || []); })
      .catch(() => { if (active) setListings([]); })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, [user]);

  if (!user) {
    return (
      <div className="page container">
        <div className="page-head"><h1>{t('account.title')}</h1></div>
        <div className="form-card" style={{ maxWidth: 460 }}>
          <p>{t('account.loginRequired')}</p>
          <button className="btn btn-primary" type="button" onClick={() => openAuth('signIn')}>{t('nav.login')}</button>
        </div>
      </div>
    );
  }

  return (
    <div className="page container">
      <div className="page-head" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', flexWrap: 'wrap', gap: 12 }}>
        <div>
          <h1>{t('account.title')}</h1>
          <p>{t('account.welcome')} <strong>{user.email}</strong></p>
        </div>
        <div style={{ display: 'flex', gap: 10 }}>
          <button className="btn btn-accent" type="button" onClick={openPost}>+ {t('nav.postAd')}</button>
          <button className="btn btn-ghost" type="button" onClick={logout}>{t('nav.logout')}</button>
        </div>
      </div>

      <section className="section">
        <h2>{t('account.myListings')}</h2>
        {loading ? (
          <p>{t('common.loading')}</p>
        ) : listings.length === 0 ? (
          <div className="form-card" style={{ maxWidth: 460 }}>
            <p style={{ margin: '0 0 12px' }}>{t('account.empty')}</p>
            <button className="btn btn-accent" type="button" onClick={openPost}>{t('account.postFirst')}</button>
          </div>
        ) : (
          <div className="table-wrap">
            <table className="data">
              <thead>
                <tr>
                  <th>{t('post.field.title')}</th>
                  <th>{t('post.field.category')}</th>
                  <th>{t('post.field.city')}</th>
                  <th>{t('post.field.price')}</th>
                  <th>{t('card.posted')}</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {listings.map((l) => (
                  <tr key={l.id}>
                    <td>{l.title}</td>
                    <td>{categoryLabel(l.category)}</td>
                    <td>{l.city}</td>
                    <td>{l.price == null ? t('card.negotiable') : `${Number(l.price).toLocaleString()} ${t('common.mad')}`}</td>
                    <td>{l.createdAt ? new Date(l.createdAt).toLocaleDateString(lang) : ''}</td>
                    <td><StatusBadge status={l.status} /></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}
