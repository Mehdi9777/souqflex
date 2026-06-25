import { useCallback, useEffect, useMemo, useState } from 'react';
import { AppContext } from './app-context.js';
import { api } from './api.js';
import { useI18n } from './i18n.jsx';
import Header from './components/Header.jsx';
import Footer from './components/Footer.jsx';
import AuthModal from './components/AuthModal.jsx';
import PostAdModal from './components/PostAdModal.jsx';
import ListingModal from './components/ListingModal.jsx';
import Home from './pages/Home.jsx';
import Contact from './pages/Contact.jsx';
import Account from './pages/Account.jsx';
import Admin from './pages/Admin.jsx';
import Legal from './pages/Legal.jsx';

function normalizePath(p) {
  if (!p) return '/';
  const clean = p.replace(/\/+$/, '');
  return clean === '' ? '/' : clean;
}

export default function App() {
  const { t } = useI18n();
  const [route, setRoute] = useState(() => normalizePath(window.location.pathname));
  const [user, setUser] = useState(null);
  const [auth, setAuth] = useState({ open: false, mode: 'signIn' });
  const [post, setPost] = useState({ open: false });
  const [listing, setListing] = useState(null);
  const [query, setQuery] = useState({ q: '', category: '', city: '' });
  const [listingsVersion, setListingsVersion] = useState(0);
  const [toasts, setToasts] = useState([]);

  const navigate = useCallback((path) => {
    const p = normalizePath(path);
    window.history.pushState({}, '', p);
    setRoute(p);
    window.scrollTo(0, 0);
  }, []);

  useEffect(() => {
    const onPop = () => setRoute(normalizePath(window.location.pathname));
    window.addEventListener('popstate', onPop);
    return () => window.removeEventListener('popstate', onPop);
  }, []);

  const refreshUser = useCallback(async () => {
    try {
      const d = await api.me();
      setUser(d.user || null);
    } catch {
      setUser(null);
    }
  }, []);

  useEffect(() => {
    refreshUser();
  }, [refreshUser]);

  const logout = useCallback(async () => {
    try {
      await api.logout();
    } catch {
      // ignore
    }
    setUser(null);
    navigate('/');
  }, [navigate]);

  const pushToast = useCallback((text, type = 'ok') => {
    const id = `${Date.now()}-${Math.random()}`;
    setToasts((l) => [...l, { id, text, type }]);
    setTimeout(() => setToasts((l) => l.filter((x) => x.id !== id)), 3500);
  }, []);

  const ctx = useMemo(
    () => ({
      route,
      navigate,
      user,
      setUser,
      refreshUser,
      logout,
      auth,
      openAuth: (mode = 'signIn') => setAuth({ open: true, mode }),
      closeAuth: () => setAuth((a) => ({ ...a, open: false })),
      setAuthMode: (mode) => setAuth({ open: true, mode }),
      post,
      openPost: () => setPost({ open: true }),
      closePost: () => setPost({ open: false }),
      listing,
      openListing: (l) => setListing(l),
      closeListing: () => setListing(null),
      query,
      setQuery,
      listingsVersion,
      refreshListings: () => setListingsVersion((v) => v + 1),
      pushToast,
    }),
    [route, navigate, user, refreshUser, logout, auth, post, listing, query, listingsVersion, pushToast],
  );

  let page;
  if (route === '/') page = <Home />;
  else if (route === '/contact') page = <Contact />;
  else if (route === '/account') page = <Account />;
  else if (route === '/admin') page = <Admin />;
  else if (route === '/privacy') page = <Legal kind="privacy" />;
  else if (route === '/terms') page = <Legal kind="terms" />;
  else
    page = (
      <div className="page container" style={{ padding: '60px 0' }}>
        <h1>404</h1>
        <p>{t('common.404')}</p>
        <button className="btn btn-primary" type="button" onClick={() => navigate('/')}>{t('common.backHome')}</button>
      </div>
    );

  return (
    <AppContext.Provider value={ctx}>
      <Header />
      <main>{page}</main>
      <Footer />
      <AuthModal />
      <PostAdModal />
      <ListingModal />
      <div className="toasts" aria-live="polite">
        {toasts.map((x) => (
          <div key={x.id} className={`toast ${x.type}`}>{x.text}</div>
        ))}
      </div>
    </AppContext.Provider>
  );
}
