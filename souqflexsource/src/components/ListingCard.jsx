import { useI18n, CATEGORIES } from '../i18n.jsx';
import { useApp } from '../app-context.js';

function priceLabel(listing, t) {
  if (listing.price == null) return t('card.negotiable');
  if (listing.price === 0) return t('card.free');
  return `${Number(listing.price).toLocaleString()} ${t('common.mad')}`;
}

export default function ListingCard({ listing }) {
  const { t, lang, categoryLabel } = useI18n();
  const { openListing } = useApp();
  const cat = CATEGORIES.find((c) => c.key === listing.category);
  const photo = listing.photos && listing.photos[0];
  const date = listing.createdAt ? new Date(listing.createdAt).toLocaleDateString(lang) : '';

  return (
    <article className="listing-card" onClick={() => openListing(listing)} role="button" tabIndex={0}
      onKeyDown={(e) => { if (e.key === 'Enter') openListing(listing); }}>
      <div className="listing-thumb">
        {photo ? <img src={photo} alt={listing.title} loading="lazy" /> : <span className="placeholder">{cat ? cat.icon : '🏷️'}</span>}
      </div>
      <div className="listing-body">
        <div className="listing-price">{priceLabel(listing, t)}</div>
        <div className="listing-title">{listing.title}</div>
        <div className="listing-meta">
          <span>{categoryLabel(listing.category)}</span>
          <span className="dot" />
          <span>{listing.city}</span>
          {date && (<><span className="dot" /><span>{date}</span></>)}
        </div>
      </div>
    </article>
  );
}
