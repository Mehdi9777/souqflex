import { useState } from 'react';
import { useI18n, CATEGORIES } from '../i18n.jsx';
import { useApp } from '../app-context.js';
import { api } from '../api.js';

function priceLabel(listing, t) {
  if (listing.price == null) return t('card.negotiable');
  if (listing.price === 0) return t('card.free');
  return `${Number(listing.price).toLocaleString()} ${t('common.mad')}`;
}

export default function ListingModal() {
  const { t, lang, categoryLabel } = useI18n();
  const { listing, closeListing, user, pushToast } = useApp();
  const [name, setName] = useState(user?.name || '');
  const [email, setEmail] = useState(user?.email || '');
  const [message, setMessage] = useState('');
  const [busy, setBusy] = useState(false);
  const [sent, setSent] = useState(false);
  const [error, setError] = useState('');

  if (!listing) return null;
  const cat = CATEGORIES.find((c) => c.key === listing.category);
  const photo = listing.photos && listing.photos[0];
  const date = listing.createdAt ? new Date(listing.createdAt).toLocaleDateString(lang) : '';

  async function submit(e) {
    e.preventDefault();
    setBusy(true);
    setError('');
    try {
      await api.submitMessage({
        listingId: listing.id,
        name,
        email,
        subject: listing.title,
        message,
      });
      setSent(true);
      pushToast(t('contact.success'), 'ok');
    } catch {
      setError(t('contact.error'));
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="modal-backdrop" onClick={closeListing}>
      <div className="modal" style={{ maxWidth: 560 }} onClick={(e) => e.stopPropagation()}>
        <button className="modal-x" type="button" onClick={closeListing} aria-label={t('common.cancel')}>×</button>

        <div className="listing-thumb" style={{ borderRadius: 12, marginBottom: 14 }}>
          {photo ? <img src={photo} alt={listing.title} /> : <span className="placeholder">{cat ? cat.icon : '🏷️'}</span>}
        </div>

        <div className="listing-price" style={{ fontSize: 22 }}>{priceLabel(listing, t)}</div>
        <h3 style={{ margin: '4px 0 6px' }}>{listing.title}</h3>
        <div className="listing-meta" style={{ marginBottom: 12 }}>
          <span>{categoryLabel(listing.category)}</span>
          <span className="dot" />
          <span>{listing.city}</span>
          {date && (<><span className="dot" /><span>{date}</span></>)}
        </div>

        {listing.description && <p style={{ color: '#303f3c', whiteSpace: 'pre-wrap' }}>{listing.description}</p>}

        <hr style={{ border: 'none', borderTop: '1px solid var(--line)', margin: '16px 0' }} />

        {sent ? (
          <div className="alert alert-ok">{t('contact.success')}</div>
        ) : (
          <form onSubmit={submit}>
            <h4 style={{ margin: '0 0 10px' }}>{t('card.contact')}</h4>
            {error && <div className="alert alert-error">{error}</div>}
            <div className="field-row">
              <div className="field">
                <label>{t('contact.name')}</label>
                <input className="input" value={name} onChange={(e) => setName(e.target.value)} />
              </div>
              <div className="field">
                <label>{t('contact.email')}</label>
                <input className="input" type="email" value={email} onChange={(e) => setEmail(e.target.value)} />
              </div>
            </div>
            <div className="field">
              <label>{t('contact.message')}</label>
              <textarea rows={3} required value={message} onChange={(e) => setMessage(e.target.value)} />
            </div>
            <button className="btn btn-primary btn-block" type="submit" disabled={busy}>
              {busy ? t('common.loading') : t('contact.send')}
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
