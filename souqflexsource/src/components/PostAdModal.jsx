import { useState } from 'react';
import { useI18n, CATEGORIES, CITIES } from '../i18n.jsx';
import { useApp } from '../app-context.js';
import { api } from '../api.js';

export default function PostAdModal() {
  const { t, categoryLabel } = useI18n();
  const { post, closePost, user, pushToast, refreshListings } = useApp();
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState('');
  const [city, setCity] = useState('');
  const [price, setPrice] = useState('');
  const [description, setDescription] = useState('');
  const [email, setEmail] = useState(user?.email || '');
  const [phone, setPhone] = useState('');
  const [photos, setPhotos] = useState([]);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  if (!post.open) return null;

  function onFiles(e) {
    const files = Array.from(e.target.files || []);
    files.forEach((f) => {
      if (!f.type.startsWith('image/')) return;
      const reader = new FileReader();
      reader.onload = () => setPhotos((p) => (p.length < 6 ? [...p, reader.result] : p));
      reader.readAsDataURL(f);
    });
    e.target.value = '';
  }

  async function submit(e) {
    e.preventDefault();
    setBusy(true);
    setError('');
    try {
      await api.submitListing({
        title,
        category,
        city,
        price: price === '' ? null : Number(price),
        description,
        email,
        phone,
        photos,
      });
      pushToast(t('post.success'), 'ok');
      refreshListings();
      closePost();
    } catch {
      setError(t('post.error'));
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="modal-backdrop" onClick={closePost}>
      <div className="modal" style={{ maxWidth: 520 }} onClick={(e) => e.stopPropagation()}>
        <button className="modal-x" type="button" onClick={closePost} aria-label={t('common.cancel')}>×</button>
        <h3>{t('post.title')}</h3>
        <p className="sub">{t('post.subtitle')}</p>

        {error && <div className="alert alert-error">{error}</div>}

        <form onSubmit={submit}>
          <div className="field">
            <label>{t('post.field.title')}</label>
            <input className="input" required minLength={3} value={title} onChange={(e) => setTitle(e.target.value)} />
          </div>

          <div className="field-row">
            <div className="field">
              <label>{t('post.field.category')}</label>
              <select className="select" required value={category} onChange={(e) => setCategory(e.target.value)}>
                <option value="">{t('post.selectCategory')}</option>
                {CATEGORIES.map((c) => (
                  <option key={c.key} value={c.key}>{c.icon} {categoryLabel(c.key)}</option>
                ))}
              </select>
            </div>
            <div className="field">
              <label>{t('post.field.city')}</label>
              <select className="select" required value={city} onChange={(e) => setCity(e.target.value)}>
                <option value="">{t('post.selectCity')}</option>
                {CITIES.map((c) => (<option key={c} value={c}>{c}</option>))}
              </select>
            </div>
          </div>

          <div className="field">
            <label>{t('post.field.price')} <span className="hint">— {t('post.field.priceHint')}</span></label>
            <input className="input" type="number" min="0" value={price} onChange={(e) => setPrice(e.target.value)} />
          </div>

          <div className="field">
            <label>{t('post.field.description')}</label>
            <textarea rows={4} value={description} onChange={(e) => setDescription(e.target.value)} />
          </div>

          <div className="field">
            <label>{t('post.field.photos')} <span className="hint">— {t('post.field.photosHint')}</span></label>
            <div className="photo-row">
              {photos.map((src, i) => (
                <div className="photo-thumb" key={i}>
                  <img src={src} alt="" />
                  <button type="button" onClick={() => setPhotos((p) => p.filter((_, j) => j !== i))}>×</button>
                </div>
              ))}
              {photos.length < 6 && (
                <label className="photo-add">
                  +
                  <input type="file" accept="image/*" multiple hidden onChange={onFiles} />
                </label>
              )}
            </div>
          </div>

          <div className="field-row">
            <div className="field">
              <label>{t('post.field.email')}</label>
              <input className="input" type="email" value={email} onChange={(e) => setEmail(e.target.value)} />
            </div>
            <div className="field">
              <label>{t('post.field.phone')}</label>
              <input className="input" value={phone} onChange={(e) => setPhone(e.target.value)} />
            </div>
          </div>
          <p className="hint" style={{ marginTop: -6, marginBottom: 14 }}>{t('post.field.contactHint')}</p>

          <button className="btn btn-accent btn-block" type="submit" disabled={busy}>
            {busy ? t('common.loading') : t('post.submit')}
          </button>
        </form>
      </div>
    </div>
  );
}
