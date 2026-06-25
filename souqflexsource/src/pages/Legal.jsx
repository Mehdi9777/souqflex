import { useI18n } from '../i18n.jsx';

const UPDATED = '24 June 2026';

const content = {
  privacy: {
    en: {
      title: 'Privacy Policy',
      intro:
        'SouqFlex ("we", "us") operates souqflex.com, a classifieds marketplace for Morocco. This policy explains what we collect, why, and your rights.',
      sections: [
        ['What we collect', [
          'Account data you provide: email address and display name.',
          'Content you post: your ads (title, description, price, city, photos) and the contact details you choose to include, plus messages you send to other users.',
          'Limited technical data. We do NOT store your exact IP address — only a salted, irreversible fingerprint and a coarse, country-level location used to prevent abuse.',
        ]],
        ['How we use it', [
          'To operate the marketplace, publish your ads, connect buyers and sellers, prevent fraud and abuse, and improve the service.',
        ]],
        ['Sharing', [
          'Ad content and any contact details you include are visible to other users so they can reach you. We do not sell your personal data.',
        ]],
        ['Sessions', [
          'A single secure, HttpOnly session cookie keeps you signed in. No third-party advertising cookies are required to use the site.',
        ]],
        ['Your rights (CNDP — Law 09-08)', [
          'Under Moroccan data-protection law you may request access to, correction of, or deletion of your personal data. Contact us through the Contact page to exercise these rights.',
        ]],
        ['Retention', [
          'We keep your data while your account and ads are active, and remove it on request or when no longer needed.',
        ]],
      ],
      note: 'This document is a starting template. Have it reviewed by a qualified advisor and registered with the CNDP where required before public launch.',
    },
    fr: {
      title: 'Politique de confidentialité',
      intro:
        'SouqFlex (« nous ») exploite souqflex.com, une marketplace de petites annonces pour le Maroc. Cette politique explique ce que nous collectons, pourquoi, et vos droits.',
      sections: [
        ['Ce que nous collectons', [
          'Données de compte que vous fournissez : adresse email et nom affiché.',
          'Contenu que vous publiez : vos annonces (titre, description, prix, ville, photos) et les coordonnées que vous choisissez d’inclure, ainsi que les messages envoyés à d’autres utilisateurs.',
          'Données techniques limitées. Nous ne stockons PAS votre adresse IP exacte — seulement une empreinte salée et irréversible et une localisation approximative (pays) pour prévenir les abus.',
        ]],
        ['Comment nous l’utilisons', [
          'Pour exploiter la marketplace, publier vos annonces, relier acheteurs et vendeurs, prévenir la fraude et améliorer le service.',
        ]],
        ['Partage', [
          'Le contenu des annonces et les coordonnées que vous incluez sont visibles par les autres utilisateurs. Nous ne vendons pas vos données personnelles.',
        ]],
        ['Sessions', [
          'Un seul cookie de session sécurisé (HttpOnly) vous garde connecté. Aucun cookie publicitaire tiers n’est nécessaire.',
        ]],
        ['Vos droits (CNDP — Loi 09-08)', [
          'Conformément à la loi marocaine sur la protection des données, vous pouvez demander l’accès, la rectification ou la suppression de vos données. Contactez-nous via la page Contact.',
        ]],
        ['Conservation', [
          'Nous conservons vos données tant que votre compte et vos annonces sont actifs, et les supprimons sur demande.',
        ]],
      ],
      note: 'Ce document est un modèle de départ. Faites-le réviser par un conseiller qualifié et déclarez-le auprès de la CNDP si nécessaire avant le lancement.',
    },
    ar: {
      title: 'سياسة الخصوصية',
      intro:
        'SouqFlex كتسير souqflex.com، منصة إعلانات مبوبة للمغرب. هاد السياسة كتشرح أش كنجمعو، علاش، والحقوق ديالك.',
      sections: [
        ['أش كنجمعو', [
          'بيانات الحساب: الإيميل والاسم.',
          'المحتوى اللي كتنشر: الإعلانات (العنوان، الوصف، الثمن، المدينة، الصور) ومعلومات التواصل اللي كتختار، والرسائل اللي كتصيفط.',
          'بيانات تقنية محدودة. ماكنخزنوش الـ IP ديالك بالضبط — غير بصمة مشفرة غير قابلة للاسترجاع وموقع تقريبي على مستوى البلد باش نمنعو الإساءة.',
        ]],
        ['كيفاش كنستعملوها', [
          'باش نسيرو المنصة، ننشرو الإعلانات، نربطو البائعين والمشترين، ونمنعو الاحتيال.',
        ]],
        ['المشاركة', [
          'محتوى الإعلان ومعلومات التواصل اللي كتزيد كيبانو للمستخدمين الآخرين. ماكنبيعوش بياناتك الشخصية.',
        ]],
        ['حقوقك (CNDP — القانون 09-08)', [
          'يمكن ليك تطلب الوصول، التصحيح ولا الحذف ديال بياناتك. تواصل معانا عبر صفحة التواصل.',
        ]],
      ],
      note: 'هاد الوثيقة نموذج أولي. خاصها مراجعة من طرف مختص وتسجيل عند CNDP إلا تطلب الأمر قبل الإطلاق.',
    },
  },

  terms: {
    en: {
      title: 'Terms of Service',
      intro: 'By using SouqFlex you agree to these terms.',
      sections: [
        ['The service', [
          'SouqFlex is a classifieds platform that lets users in Morocco post ads to buy and sell goods and services. SouqFlex is only an intermediary and is NOT a party to any transaction between users.',
        ]],
        ['Eligibility', [
          'You must be at least 18 years old and use the platform for the Moroccan market.',
        ]],
        ['Your listings', [
          'You are responsible for your ads and dealings. Listings must be accurate, lawful, and concern items or services you are entitled to offer.',
        ]],
        ['Prohibited content', [
          'No illegal, stolen, counterfeit or dangerous items (weapons, drugs, etc.), no fraud, spam or adult content.',
          'SouqFlex is a goods & services marketplace, not a jobs or staffing board — job, worker and recruitment postings are not allowed.',
        ]],
        ['Moderation', [
          'We may hide, remove or reject any ad and suspend accounts that violate these terms.',
        ]],
        ['Liability', [
          'The service is provided "as is". SouqFlex is not liable for the quality, safety or legality of items, or for dealings between users.',
        ]],
        ['Governing law', [
          'These terms are governed by the laws of the Kingdom of Morocco.',
        ]],
      ],
      note: 'This document is a starting template and should be reviewed by a qualified legal advisor before public launch.',
    },
    fr: {
      title: 'Conditions d’utilisation',
      intro: 'En utilisant SouqFlex, vous acceptez ces conditions.',
      sections: [
        ['Le service', [
          'SouqFlex est une plateforme de petites annonces permettant aux utilisateurs au Maroc de publier des annonces pour acheter et vendre des biens et services. SouqFlex est un simple intermédiaire et n’est PAS partie aux transactions entre utilisateurs.',
        ]],
        ['Admissibilité', [
          'Vous devez avoir au moins 18 ans et utiliser la plateforme pour le marché marocain.',
        ]],
        ['Vos annonces', [
          'Vous êtes responsable de vos annonces et de vos transactions. Les annonces doivent être exactes, licites et porter sur des biens ou services que vous êtes en droit de proposer.',
        ]],
        ['Contenu interdit', [
          'Aucun article illégal, volé, contrefait ou dangereux (armes, drogues, etc.), pas de fraude, spam ou contenu pour adultes.',
          'SouqFlex est une marketplace de biens et services, pas un site d’emploi — les annonces d’emploi, de travailleurs et de recrutement ne sont pas autorisées.',
        ]],
        ['Modération', [
          'Nous pouvons masquer, supprimer ou rejeter toute annonce et suspendre les comptes qui enfreignent ces conditions.',
        ]],
        ['Responsabilité', [
          'Le service est fourni « en l’état ». SouqFlex n’est pas responsable de la qualité, de la sécurité ou de la légalité des articles, ni des transactions entre utilisateurs.',
        ]],
        ['Droit applicable', [
          'Ces conditions sont régies par le droit du Royaume du Maroc.',
        ]],
      ],
      note: 'Ce document est un modèle de départ et devrait être révisé par un conseiller juridique qualifié avant le lancement.',
    },
    ar: {
      title: 'شروط الاستخدام',
      intro: 'باستعمالك لـ SouqFlex، كتوافق على هاد الشروط.',
      sections: [
        ['الخدمة', [
          'SouqFlex منصة إعلانات مبوبة كتسمح للمستخدمين فالمغرب باش ينشرو إعلانات للبيع والشراء ديال السلع والخدمات. SouqFlex وسيط فقط وماشي طرف فأي معاملة بين المستخدمين.',
        ]],
        ['الأهلية', [
          'خاصك تكون عندك 18 عام على الأقل وتستعمل المنصة للسوق المغربي.',
        ]],
        ['الإعلانات ديالك', [
          'نتا المسؤول على الإعلانات والمعاملات ديالك. الإعلانات خاصها تكون صحيحة وقانونية.',
        ]],
        ['المحتوى الممنوع', [
          'ممنوع السلع غير القانونية، المسروقة، المزورة ولا الخطيرة (السلاح، المخدرات...)، الاحتيال، السبام ولا المحتوى الإباحي.',
          'SouqFlex سوق للسلع والخدمات، ماشي موقع للشغل — إعلانات الشغل والعمال والتوظيف ممنوعة.',
        ]],
        ['الإشراف', [
          'يمكن لينا نخبيو، نحيدو ولا نرفضو أي إعلان ونوقفو الحسابات اللي كتخرق الشروط.',
        ]],
        ['المسؤولية', [
          'الخدمة مقدمة «كما هي». SouqFlex ماشي مسؤول على جودة ولا سلامة ولا قانونية السلع، ولا على المعاملات بين المستخدمين.',
        ]],
        ['القانون المطبق', [
          'هاد الشروط خاضعة لقوانين المملكة المغربية.',
        ]],
      ],
      note: 'هاد الوثيقة نموذج أولي وخاصها مراجعة من طرف مستشار قانوني مختص قبل الإطلاق.',
    },
  },
};

export default function Legal({ kind }) {
  const { lang } = useI18n();
  const data = content[kind]?.[lang] || content[kind]?.en;
  if (!data) return null;

  return (
    <div className="page container">
      <div className="page-head"><h1>{data.title}</h1><p className="hint">{UPDATED}</p></div>
      <div className="prose">
        <p>{data.intro}</p>
        {data.sections.map(([h, paras]) => (
          <div key={h}>
            <h2>{h}</h2>
            {paras.map((p, i) => (<p key={i}>{p}</p>))}
          </div>
        ))}
        <p className="hint" style={{ marginTop: 24 }}>{data.note}</p>
      </div>
    </div>
  );
}
