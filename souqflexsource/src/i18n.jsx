import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';

export const SUPPORTED = [
  { code: 'en', label: 'English', dir: 'ltr' },
  { code: 'fr', label: 'Français', dir: 'ltr' },
  { code: 'ar', label: 'الدارجة', dir: 'rtl' },
];

// Canonical category keys (must match server CATEGORIES) + display metadata.
export const CATEGORIES = [
  { key: 'vehicles', icon: '🚗' },
  { key: 'property', icon: '🏠' },
  { key: 'electronics', icon: '📱' },
  { key: 'home', icon: '🛋️' },
  { key: 'fashion', icon: '👗' },
  { key: 'leisure', icon: '🎮' },
  { key: 'services', icon: '🛠️' },
  { key: 'pets', icon: '🐾' },
  { key: 'business', icon: '🏪' },
];

export const CITIES = [
  'Casablanca', 'Rabat', 'Marrakech', 'Fès', 'Tanger', 'Agadir',
  'Meknès', 'Oujda', 'Kénitra', 'Tétouan', 'Salé', 'Nador',
  'El Jadida', 'Beni Mellal', 'Mohammedia', 'Safi',
];

const dict = {
  en: {
    'brand.tagline': "Morocco's classifieds marketplace",
    'nav.browse': 'Browse',
    'nav.postAd': 'Post an ad',
    'nav.login': 'Log in',
    'nav.account': 'My account',
    'nav.admin': 'Admin',
    'nav.logout': 'Log out',
    'search.placeholder': 'What are you looking for?',
    'search.button': 'Search',

    'hero.title': 'Buy & sell locally across Morocco',
    'hero.subtitle':
      'Free classifieds for vehicles, property, electronics, home, fashion and services — from Casablanca to Marrakech and everywhere in between.',
    'hero.cta': 'Post a free ad',

    'categories.title': 'Browse categories',
    'listings.latest': 'Latest listings',
    'listings.results': 'Results',
    'listings.empty': 'No ads yet',
    'listings.emptyHint': 'Be the first to post an ad in this category.',
    'filter.allCities': 'All cities',
    'filter.allCategories': 'All categories',
    'filter.clear': 'Clear filters',

    'card.negotiable': 'Negotiable',
    'card.free': 'Free',
    'card.contact': 'Message seller',
    'card.posted': 'Posted',

    'post.title': 'Post an ad',
    'post.subtitle': 'It takes less than a minute. Your ad is visible across Morocco.',
    'post.field.title': 'Ad title',
    'post.field.description': 'Description',
    'post.field.category': 'Category',
    'post.field.city': 'City',
    'post.field.price': 'Price (MAD)',
    'post.field.priceHint': 'Leave empty for “Negotiable”.',
    'post.field.photos': 'Photos',
    'post.field.photosHint': 'Up to 6 images.',
    'post.field.email': 'Contact email',
    'post.field.phone': 'Contact phone',
    'post.field.contactHint': 'Add at least an email or a phone so buyers can reach you.',
    'post.selectCategory': 'Select a category',
    'post.selectCity': 'Select a city',
    'post.submit': 'Publish ad',
    'post.success': 'Your ad is live. 🎉',
    'post.error': 'Could not publish your ad. Please check the fields and try again.',

    'auth.signIn': 'Log in',
    'auth.signUp': 'Create account',
    'auth.email': 'Email',
    'auth.password': 'Password',
    'auth.name': 'Name',
    'auth.submitSignIn': 'Log in',
    'auth.submitSignUp': 'Sign up',
    'auth.toSignUp': "Don't have an account? Sign up",
    'auth.toSignIn': 'Already have an account? Log in',
    'auth.welcome': 'Welcome back!',
    'auth.created': 'Account created. Welcome to SouqFlex!',
    'auth.error': 'Invalid email or password.',
    'auth.errorExists': 'This email is already registered.',
    'auth.errorWeak': 'Password must be at least 8 characters.',

    'contact.title': 'Contact us',
    'contact.subtitle': 'Questions, feedback or a problem with an ad? Send us a message.',
    'contact.name': 'Your name',
    'contact.email': 'Your email',
    'contact.subject': 'Subject',
    'contact.message': 'Message',
    'contact.send': 'Send message',
    'contact.success': 'Thanks! Your message has been sent.',
    'contact.error': 'Could not send your message. Please try again.',

    'account.title': 'My account',
    'account.welcome': 'Signed in as',
    'account.myListings': 'My listings',
    'account.empty': "You haven't posted any ads yet.",
    'account.postFirst': 'Post your first ad',
    'account.loginRequired': 'Please log in to see your account.',

    'admin.title': 'Admin dashboard',
    'admin.loginTitle': 'Admin sign in',
    'admin.email': 'Admin email',
    'admin.password': 'Password',
    'admin.twofa': '2FA code',
    'admin.twofaHint': '6-digit code from your authenticator app.',
    'admin.signIn': 'Sign in',
    'admin.error': 'Login failed. Check email, password and 2FA code.',
    'admin.logout': 'Log out',
    'admin.tab.overview': 'Overview',
    'admin.tab.users': 'Users',
    'admin.tab.listings': 'Listings',
    'admin.tab.messages': 'Messages',
    'admin.tab.audit': 'Audit log',
    'admin.stat.users': 'Users',
    'admin.stat.listings': 'Listings',
    'admin.stat.messages': 'Messages',
    'admin.stat.newMessages': 'New messages',
    'admin.sources': 'Traffic sources (UTM / referrer)',
    'admin.countries': 'Users by country',
    'admin.recentActivity': 'Recent activity',
    'admin.listingsByStatus': 'Listings by status',
    'admin.storageWarning':
      'Vercel Blob is not configured. Data is stored in an ephemeral in-memory store and will be lost on redeploy.',
    'admin.action.activate': 'Activate',
    'admin.action.hide': 'Hide',
    'admin.action.reject': 'Reject',
    'admin.empty': 'Nothing here yet.',

    'footer.tagline': "Morocco's classifieds marketplace. Buy & sell locally.",
    'footer.links': 'Links',
    'footer.privacy': 'Privacy',
    'footer.terms': 'Terms',
    'footer.contact': 'Contact',
    'footer.language': 'Language',
    'footer.rights': 'All rights reserved.',
    'footer.disclaimer':
      'SouqFlex is a classifieds platform connecting buyers and sellers in Morocco. SouqFlex is not a party to transactions between users.',

    'common.loading': 'Loading…',
    'common.optional': 'optional',
    'common.cancel': 'Cancel',
    'common.backHome': 'Back to home',
    'common.404': 'Page not found',
    'common.mad': 'MAD',
  },

  fr: {
    'brand.tagline': 'La marketplace de petites annonces du Maroc',
    'nav.browse': 'Parcourir',
    'nav.postAd': 'Déposer une annonce',
    'nav.login': 'Connexion',
    'nav.account': 'Mon compte',
    'nav.admin': 'Admin',
    'nav.logout': 'Déconnexion',
    'search.placeholder': 'Que recherchez-vous ?',
    'search.button': 'Rechercher',

    'hero.title': 'Achetez et vendez localement partout au Maroc',
    'hero.subtitle':
      'Petites annonces gratuites : véhicules, immobilier, électronique, maison, mode et services — de Casablanca à Marrakech et partout ailleurs.',
    'hero.cta': 'Déposer une annonce gratuite',

    'categories.title': 'Parcourir les catégories',
    'listings.latest': 'Dernières annonces',
    'listings.results': 'Résultats',
    'listings.empty': 'Aucune annonce pour le moment',
    'listings.emptyHint': 'Soyez le premier à déposer une annonce dans cette catégorie.',
    'filter.allCities': 'Toutes les villes',
    'filter.allCategories': 'Toutes les catégories',
    'filter.clear': 'Effacer les filtres',

    'card.negotiable': 'Négociable',
    'card.free': 'Gratuit',
    'card.contact': 'Contacter le vendeur',
    'card.posted': 'Publié',

    'post.title': 'Déposer une annonce',
    'post.subtitle': "Cela prend moins d'une minute. Votre annonce est visible dans tout le Maroc.",
    'post.field.title': "Titre de l'annonce",
    'post.field.description': 'Description',
    'post.field.category': 'Catégorie',
    'post.field.city': 'Ville',
    'post.field.price': 'Prix (MAD)',
    'post.field.priceHint': 'Laissez vide pour « Négociable ».',
    'post.field.photos': 'Photos',
    'post.field.photosHint': "Jusqu'à 6 images.",
    'post.field.email': 'Email de contact',
    'post.field.phone': 'Téléphone de contact',
    'post.field.contactHint': 'Ajoutez au moins un email ou un téléphone pour être contacté.',
    'post.selectCategory': 'Choisir une catégorie',
    'post.selectCity': 'Choisir une ville',
    'post.submit': "Publier l'annonce",
    'post.success': 'Votre annonce est en ligne. 🎉',
    'post.error': "Impossible de publier l'annonce. Vérifiez les champs et réessayez.",

    'auth.signIn': 'Connexion',
    'auth.signUp': 'Créer un compte',
    'auth.email': 'Email',
    'auth.password': 'Mot de passe',
    'auth.name': 'Nom',
    'auth.submitSignIn': 'Se connecter',
    'auth.submitSignUp': "S'inscrire",
    'auth.toSignUp': "Pas de compte ? Inscrivez-vous",
    'auth.toSignIn': 'Déjà un compte ? Connectez-vous',
    'auth.welcome': 'Bon retour !',
    'auth.created': 'Compte créé. Bienvenue sur SouqFlex !',
    'auth.error': 'Email ou mot de passe invalide.',
    'auth.errorExists': 'Cet email est déjà enregistré.',
    'auth.errorWeak': 'Le mot de passe doit comporter au moins 8 caractères.',

    'contact.title': 'Contactez-nous',
    'contact.subtitle': "Une question, un avis ou un problème avec une annonce ? Écrivez-nous.",
    'contact.name': 'Votre nom',
    'contact.email': 'Votre email',
    'contact.subject': 'Sujet',
    'contact.message': 'Message',
    'contact.send': 'Envoyer',
    'contact.success': 'Merci ! Votre message a été envoyé.',
    'contact.error': "Impossible d'envoyer votre message. Réessayez.",

    'account.title': 'Mon compte',
    'account.welcome': 'Connecté en tant que',
    'account.myListings': 'Mes annonces',
    'account.empty': "Vous n'avez pas encore déposé d'annonce.",
    'account.postFirst': 'Déposer ma première annonce',
    'account.loginRequired': 'Connectez-vous pour voir votre compte.',

    'admin.title': 'Tableau de bord admin',
    'admin.loginTitle': 'Connexion admin',
    'admin.email': 'Email admin',
    'admin.password': 'Mot de passe',
    'admin.twofa': 'Code 2FA',
    'admin.twofaHint': "Code à 6 chiffres de votre application d'authentification.",
    'admin.signIn': 'Se connecter',
    'admin.error': 'Échec de connexion. Vérifiez email, mot de passe et code 2FA.',
    'admin.logout': 'Déconnexion',
    'admin.tab.overview': "Vue d'ensemble",
    'admin.tab.users': 'Utilisateurs',
    'admin.tab.listings': 'Annonces',
    'admin.tab.messages': 'Messages',
    'admin.tab.audit': "Journal d'audit",
    'admin.stat.users': 'Utilisateurs',
    'admin.stat.listings': 'Annonces',
    'admin.stat.messages': 'Messages',
    'admin.stat.newMessages': 'Nouveaux messages',
    'admin.sources': 'Sources de trafic (UTM / référent)',
    'admin.countries': 'Utilisateurs par pays',
    'admin.recentActivity': 'Activité récente',
    'admin.listingsByStatus': 'Annonces par statut',
    'admin.storageWarning':
      'Vercel Blob non configuré. Les données sont en mémoire éphémère et seront perdues au redéploiement.',
    'admin.action.activate': 'Activer',
    'admin.action.hide': 'Masquer',
    'admin.action.reject': 'Rejeter',
    'admin.empty': 'Rien pour le moment.',

    'footer.tagline': 'La marketplace de petites annonces du Maroc. Achetez et vendez localement.',
    'footer.links': 'Liens',
    'footer.privacy': 'Confidentialité',
    'footer.terms': 'Conditions',
    'footer.contact': 'Contact',
    'footer.language': 'Langue',
    'footer.rights': 'Tous droits réservés.',
    'footer.disclaimer':
      "SouqFlex est une plateforme de petites annonces reliant acheteurs et vendeurs au Maroc. SouqFlex n'est pas partie aux transactions entre utilisateurs.",

    'common.loading': 'Chargement…',
    'common.optional': 'optionnel',
    'common.cancel': 'Annuler',
    'common.backHome': "Retour à l'accueil",
    'common.404': 'Page introuvable',
    'common.mad': 'MAD',
  },

  ar: {
    'brand.tagline': 'سوق الإعلانات المبوبة ديال المغرب',
    'nav.browse': 'تصفح',
    'nav.postAd': 'زيد إعلان',
    'nav.login': 'دخول',
    'nav.account': 'الحساب ديالي',
    'nav.admin': 'الأدمين',
    'nav.logout': 'خروج',
    'search.placeholder': 'علاش كتقلب؟',
    'search.button': 'قلب',

    'hero.title': 'بيع وشري بسهولة فكل المغرب',
    'hero.subtitle':
      'إعلانات مبوبة فابور: طوموبيلات، عقارات، إلكترونيك، دار، موضة وخدمات — من كازا حتى مراكش وفكل مكان.',
    'hero.cta': 'زيد إعلان فابور',

    'categories.title': 'التصنيفات',
    'listings.latest': 'آخر الإعلانات',
    'listings.results': 'النتائج',
    'listings.empty': 'ماكاينش إعلانات دابا',
    'listings.emptyHint': 'كون أول واحد يزيد إعلان فهاد التصنيف.',
    'filter.allCities': 'كل المدن',
    'filter.allCategories': 'كل التصنيفات',
    'filter.clear': 'مسح الفلاتر',

    'card.negotiable': 'قابل للتفاوض',
    'card.free': 'فابور',
    'card.contact': 'تواصل مع البائع',
    'card.posted': 'تنشر',

    'post.title': 'زيد إعلان',
    'post.subtitle': 'كياخذ أقل من دقيقة. الإعلان ديالك يبان فكل المغرب.',
    'post.field.title': 'عنوان الإعلان',
    'post.field.description': 'الوصف',
    'post.field.category': 'التصنيف',
    'post.field.city': 'المدينة',
    'post.field.price': 'الثمن (درهم)',
    'post.field.priceHint': 'خليه خاوي إلا بغيتي «قابل للتفاوض».',
    'post.field.photos': 'الصور',
    'post.field.photosHint': 'حتى 6 صور.',
    'post.field.email': 'الإيميل ديال التواصل',
    'post.field.phone': 'التيليفون ديال التواصل',
    'post.field.contactHint': 'زيد على الأقل إيميل ولا تيليفون باش يقدرو يتواصلو معاك.',
    'post.selectCategory': 'اختار تصنيف',
    'post.selectCity': 'اختار مدينة',
    'post.submit': 'نشر الإعلان',
    'post.success': 'الإعلان ديالك مباشر. 🎉',
    'post.error': 'ماقدرناش ننشرو الإعلان. عافاك تأكد من المعلومات وعاود.',

    'auth.signIn': 'دخول',
    'auth.signUp': 'إنشاء حساب',
    'auth.email': 'الإيميل',
    'auth.password': 'كلمة السر',
    'auth.name': 'الاسم',
    'auth.submitSignIn': 'دخول',
    'auth.submitSignUp': 'تسجيل',
    'auth.toSignUp': 'ماعندكش حساب؟ سجل',
    'auth.toSignIn': 'عندك حساب؟ دخل',
    'auth.welcome': 'مرحبا بيك من جديد!',
    'auth.created': 'تم إنشاء الحساب. مرحبا بيك فـ SouqFlex!',
    'auth.error': 'الإيميل ولا كلمة السر غالطين.',
    'auth.errorExists': 'هاد الإيميل مسجل من قبل.',
    'auth.errorWeak': 'كلمة السر خاصها تكون على الأقل 8 حروف.',

    'contact.title': 'تواصل معانا',
    'contact.subtitle': 'عندك سؤال، رأي ولا مشكل مع إعلان؟ صيفط لينا رسالة.',
    'contact.name': 'سميتك',
    'contact.email': 'الإيميل ديالك',
    'contact.subject': 'الموضوع',
    'contact.message': 'الرسالة',
    'contact.send': 'صيفط',
    'contact.success': 'شكرا! الرسالة ديالك توصلات.',
    'contact.error': 'ماقدرناش نصيفطو الرسالة. عاود عافاك.',

    'account.title': 'الحساب ديالي',
    'account.welcome': 'مسجل بـ',
    'account.myListings': 'الإعلانات ديالي',
    'account.empty': 'مازال ماعندك حتى إعلان.',
    'account.postFirst': 'زيد أول إعلان ديالك',
    'account.loginRequired': 'دخل باش تشوف الحساب ديالك.',

    'admin.title': 'لوحة الأدمين',
    'admin.loginTitle': 'دخول الأدمين',
    'admin.email': 'إيميل الأدمين',
    'admin.password': 'كلمة السر',
    'admin.twofa': 'كود 2FA',
    'admin.twofaHint': 'كود 6 أرقام من تطبيق المصادقة.',
    'admin.signIn': 'دخول',
    'admin.error': 'فشل الدخول. تأكد من الإيميل وكلمة السر وكود 2FA.',
    'admin.logout': 'خروج',
    'admin.tab.overview': 'نظرة عامة',
    'admin.tab.users': 'المستخدمين',
    'admin.tab.listings': 'الإعلانات',
    'admin.tab.messages': 'الرسائل',
    'admin.tab.audit': 'سجل التدقيق',
    'admin.stat.users': 'المستخدمين',
    'admin.stat.listings': 'الإعلانات',
    'admin.stat.messages': 'الرسائل',
    'admin.stat.newMessages': 'رسائل جديدة',
    'admin.sources': 'مصادر الزيارات (UTM / المُحيل)',
    'admin.countries': 'المستخدمين حسب البلد',
    'admin.recentActivity': 'آخر النشاطات',
    'admin.listingsByStatus': 'الإعلانات حسب الحالة',
    'admin.storageWarning':
      'Vercel Blob ماشي مكونفيكوري. البيانات فالميموار مؤقتة وغادي تتمسح من بعد إعادة النشر.',
    'admin.action.activate': 'تفعيل',
    'admin.action.hide': 'إخفاء',
    'admin.action.reject': 'رفض',
    'admin.empty': 'ماكاين والو دابا.',

    'footer.tagline': 'سوق الإعلانات المبوبة ديال المغرب. بيع وشري بسهولة.',
    'footer.links': 'روابط',
    'footer.privacy': 'الخصوصية',
    'footer.terms': 'الشروط',
    'footer.contact': 'تواصل',
    'footer.language': 'اللغة',
    'footer.rights': 'جميع الحقوق محفوظة.',
    'footer.disclaimer':
      'SouqFlex منصة إعلانات مبوبة كتربط البائعين والمشترين فالمغرب. SouqFlex ماشي طرف فالمعاملات بين المستخدمين.',

    'common.loading': 'كيتحمل…',
    'common.optional': 'اختياري',
    'common.cancel': 'إلغاء',
    'common.backHome': 'الرجوع للرئيسية',
    'common.404': 'الصفحة ماكايناش',
    'common.mad': 'درهم',
  },
};

const categoryLabels = {
  en: {
    vehicles: 'Vehicles', property: 'Property', electronics: 'Electronics', home: 'Home & Garden',
    fashion: 'Fashion', leisure: 'Hobbies & Leisure', services: 'Services', pets: 'Pets', business: 'Business',
  },
  fr: {
    vehicles: 'Véhicules', property: 'Immobilier', electronics: 'Électronique', home: 'Maison & Jardin',
    fashion: 'Mode', leisure: 'Loisirs', services: 'Services', pets: 'Animaux', business: 'Professionnel',
  },
  ar: {
    vehicles: 'طوموبيلات', property: 'عقارات', electronics: 'إلكترونيك', home: 'دار وحديقة',
    fashion: 'موضة', leisure: 'هوايات وترفيه', services: 'خدمات', pets: 'حيوانات', business: 'تجاري',
  },
};

const I18nContext = createContext(null);

export function I18nProvider({ children }) {
  const [lang, setLangState] = useState(() => {
    if (typeof localStorage !== 'undefined') {
      const saved = localStorage.getItem('sf_lang');
      if (saved && SUPPORTED.some((l) => l.code === saved)) return saved;
    }
    return 'en';
  });

  const dir = useMemo(() => SUPPORTED.find((l) => l.code === lang)?.dir || 'ltr', [lang]);

  useEffect(() => {
    document.documentElement.lang = lang;
    document.documentElement.dir = dir;
  }, [lang, dir]);

  const setLang = useCallback((code) => {
    setLangState(code);
    try {
      localStorage.setItem('sf_lang', code);
    } catch {
      // ignore storage failures
    }
  }, []);

  const t = useCallback(
    (key, vars) => {
      let str = (dict[lang] && dict[lang][key]) || dict.en[key] || key;
      if (vars) for (const [k, v] of Object.entries(vars)) str = str.replace(`{${k}}`, v);
      return str;
    },
    [lang],
  );

  const categoryLabel = useCallback(
    (key) => (categoryLabels[lang] && categoryLabels[lang][key]) || categoryLabels.en[key] || key,
    [lang],
  );

  const value = useMemo(
    () => ({ lang, setLang, dir, t, categoryLabel }),
    [lang, setLang, dir, t, categoryLabel],
  );

  return <I18nContext.Provider value={value}>{children}</I18nContext.Provider>;
}

export function useI18n() {
  const ctx = useContext(I18nContext);
  if (!ctx) throw new Error('useI18n must be used within I18nProvider');
  return ctx;
}
