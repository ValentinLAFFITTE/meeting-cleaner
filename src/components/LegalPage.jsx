import { THEME } from '../theme.js';

// Page « Mentions légales, confidentialité & cookies » (droit français / RGPD)
//
// ⚠️ À COMPLÉTER AVANT MISE EN PRODUCTION : renseignez les champs vides de LEGAL.
// Tant qu'un champ est vide, la page affiche « [À COMPLÉTER] » en rouge.
//  - LCEN art. 6 III : l'éditeur professionnel (le site est monétisé par AdSense)
//    doit indiquer nom, adresse, e-mail, téléphone et, le cas échéant, SIRET.
//  - RGPD art. 13 : le responsable de traitement doit être identifiable et joignable.
const LEGAL = {
  editorName: 'Valentin Laffitte',
  editorStatus: 'Particulier',      // ex : « Entrepreneur individuel (micro-entreprise) » ou « Particulier »
  siret: '',             // ex : « 123 456 789 00012 » (laisser vide si aucun)
  address: '97 Place Alphonse Laveran',           // adresse postale (une domiciliation est acceptée)
  email: 'machalosite@gmail.com',             // adresse de contact, utilisée aussi pour l'exercice des droits RGPD
  phone: '06 07 22 54 65',             // numéro de téléphone (obligatoire pour un éditeur professionnel)
  publicationDirector: 'Valentin Laffitte',
  lastUpdate: '28 novembre 2026'
};

const ACCENT = THEME.accent;
const INK = THEME.ink;
const MUTED = THEME.inkMuted;

const Field = ({ value }) =>
  value ? <>{value}</> : <strong style={{ color: '#b91c1c' }}>[À COMPLÉTER]</strong>;

const H2 = ({ id, children }) => (
  <h2 id={id} style={{ fontSize: '1.3rem', marginTop: '36px', paddingBottom: '6px', borderBottom: `2px solid ${INK}` }}>{children}</h2>
);
const H3 = ({ children }) => <h3 style={{ fontSize: '1.02rem', marginTop: '22px', marginBottom: '6px' }}>{children}</h3>;
const P = ({ children }) => <p style={{ lineHeight: '1.65', color: MUTED, margin: '8px 0' }}>{children}</p>;
const TH = { textAlign: 'left', padding: '6px 8px', borderBottom: `2px solid ${INK}`, fontSize: '0.8rem' };
const TD = { padding: '6px 8px', borderBottom: '1px solid #d0cbc1', fontSize: '0.8rem', color: MUTED, verticalAlign: 'top' };

// Inventaire des traceurs (recommandation CNIL : finalité, émetteur, durée).
// Les noms et durées des cookies Google sont ceux documentés par Google ; ils peuvent évoluer.
const TRACKERS = [
  ['meeting_* (stockage local)', 'MeetClean', 'Conserver vos notes, participants et sessions sur votre appareil', "Jusqu'à suppression par vous", 'Non (strictement nécessaire)'],
  ['FCCDCF, FCNEC', 'Google (gestion du consentement)', 'Mémoriser vos choix dans le bandeau cookies', '13 mois maximum', 'Non (strictement nécessaire)'],
  ['__gads, __gpi', 'Google AdSense', "Diffusion et mesure des annonces, limitation de la répétition d'une même annonce", '13 mois maximum', 'Oui'],
  ['__eoi', 'Google AdSense', 'Sécurité et lutte contre la fraude publicitaire', '6 mois maximum', 'Oui'],
  ['IDE, DSID, test_cookie (domaine doubleclick.net)', 'Google', 'Publicité personnalisée et mesure', '13 mois maximum', 'Oui'],
];

const A = ({ href, children }) => <a href={href} target="_blank" rel="noopener noreferrer" style={{ color: ACCENT, fontWeight: 600 }}>{children}</a>;

export default function LegalPage({ onDeleteData, onManageCookies, deleteLabel }) {
  const contact = LEGAL.email
    ? <a href={`mailto:${LEGAL.email}`} style={{ color: ACCENT, fontWeight: 600 }}>{LEGAL.email}</a>
    : <Field value="" />;

  return (
    <div style={{ minHeight: '100vh', backgroundColor: '#f4f1ea', color: INK, padding: '40px 20px' }}>
      <main style={{ maxWidth: '780px', margin: '0 auto', backgroundColor: '#ffffff', border: `2px solid ${INK}`, padding: '32px', boxShadow: `4px 4px 0px ${INK}` }}>
        <a href="/" style={{ color: ACCENT, fontWeight: '700', textDecoration: 'none', fontSize: '0.9rem' }}>
          ← Retour au générateur MeetClean
        </a>
        <h1 style={{ fontSize: '1.8rem', marginTop: '20px', marginBottom: '8px', letterSpacing: '-0.02em' }}>
          Mentions légales, confidentialité & cookies
        </h1>
        <p style={{ color: MUTED, fontSize: '0.85rem', borderBottom: '1px solid #d0cbc1', paddingBottom: '16px' }}>
          Dernière mise à jour : {LEGAL.lastUpdate} — Site : meetclean.app
        </p>

        <nav aria-label="Sommaire" style={{ fontSize: '0.9rem', lineHeight: '1.8' }}>
          <a href="#mentions-legales" style={{ color: ACCENT }}>1. Mentions légales</a> ·{' '}
          <a href="#confidentialite" style={{ color: ACCENT }}>2. Données personnelles</a> ·{' '}
          <a href="#cookies" style={{ color: ACCENT }}>3. Cookies & publicité</a> ·{' '}
          <a href="#mineurs" style={{ color: ACCENT }}>4. Mineurs</a> ·{' '}
          <a href="#droits" style={{ color: ACCENT }}>5. Vos droits</a> ·{' '}
          <a href="#conditions" style={{ color: ACCENT }}>6. Conditions d'utilisation</a>
        </nav>

        {/* 1. MENTIONS LÉGALES — LCEN n° 2004-575, art. 6 III */}
        <H2 id="mentions-legales">1. Mentions légales</H2>
        <H3>Éditeur du site</H3>
        <P>
          <strong>{LEGAL.editorName}</strong> — <Field value={LEGAL.editorStatus} /><br />
          SIRET : {LEGAL.siret || 'non applicable'}<br />
          Adresse : <Field value={LEGAL.address} /><br />
          E-mail : {contact}<br />
          Téléphone : <Field value={LEGAL.phone} /><br />
          Directeur de la publication : {LEGAL.publicationDirector}
        </P>
        <H3>Hébergeur</H3>
        <P>
          Vercel Inc., 440 N Barranca Ave #4133, Covina, CA 91723, États-Unis —{' '}
          <A href="https://vercel.com/contact">vercel.com/contact</A>
        </P>
        <H3>Propriété intellectuelle</H3>
        <P>
          Les textes, le code, le logo et la mise en page de MeetClean sont protégés par le droit d'auteur.
          Les comptes rendus que vous générez vous appartiennent entièrement : MeetClean n'en revendique aucun droit et n'y a pas accès.
        </P>

        {/* 2. RGPD */}
        <H2 id="confidentialite">2. Protection des données personnelles (RGPD)</H2>
        <H3>Responsable du traitement</H3>
        <P>{LEGAL.editorName}, joignable à l'adresse {contact}.</P>

        <H3>a) Vos notes de réunion : aucune collecte</H3>
        <P>
          Lorsque vous saisissez ou collez vos notes, l'analyse s'exécute entièrement en JavaScript dans votre navigateur.
          Vos textes, noms de participants et budgets ne sont envoyés à aucun serveur MeetClean ni à aucune intelligence artificielle.
          Ils sont conservés uniquement dans le stockage local de votre navigateur (<code>localStorage</code>) pour éviter de perdre votre travail.
          Ce stockage est strictement nécessaire au service que vous demandez et n'est soumis à aucun consentement (article 82 de la loi Informatique et Libertés).
          Il reste sur votre appareil jusqu'à ce que vous l'effaciez, par exemple avec le bouton « Supprimer mes données locales ».
        </P>

        <H3>b) Dictée vocale (optionnelle)</H3>
        <P>
          Le bouton « Dicter » utilise la reconnaissance vocale intégrée à votre navigateur (Web Speech API).
          Selon le navigateur (Google Chrome, Microsoft Edge, Apple Safari…), le son de votre micro peut être envoyé aux serveurs de l'éditeur du navigateur
          pour être converti en texte. Ce traitement relève de cet éditeur. MeetClean ne reçoit ni l'audio ni le texte.
          Pour des réunions confidentielles, privilégiez la saisie au clavier.
        </P>

        <H3>c) Noms de tiers dans vos notes</H3>
        <P>
          Si vous saisissez les noms de participants ou d'autres personnes, ces informations restent sur votre appareil.
          Vous restez responsable de leur utilisation et des comptes rendus que vous diffusez.
        </P>

        <H3>d) Journaux techniques d'hébergement</H3>
        <P>
          Comme tout site web, l'hébergeur Vercel enregistre des données techniques de connexion (adresse IP, navigateur, date et page demandée)
          pour assurer la sécurité et le bon fonctionnement du service. Base légale : intérêt légitime (art. 6.1.f RGPD).
          Durée : limitée, selon la politique de l'hébergeur. Ces données peuvent être traitées aux États-Unis, dans le cadre du
          EU-US Data Privacy Framework et/ou des clauses contractuelles types de la Commission européenne.
        </P>

        <H3>e) Ce que MeetClean ne fait pas</H3>
        <P>
          Pas de compte utilisateur, pas de formulaire, pas d'outil de mesure d'audience, pas de revente de données.
          La police de caractères est hébergée sur meetclean.app (aucun appel à Google Fonts).
          Aucune décision automatisée produisant des effets juridiques n'est prise à votre égard.
        </P>

        <H3>f) Sécurité</H3>
        <P>
          Le site est servi exclusivement en HTTPS, avec des en-têtes de sécurité (HSTS, protection contre l'intégration dans des sites tiers,
          restriction de l'accès au micro au seul site meetclean.app). Le micro n'est jamais activé sans action de votre part.
        </P>

        {/* 3. COOKIES */}
        <H2 id="cookies">3. Cookies et publicité (Google AdSense)</H2>
        <P>
          Pour que l'outil reste gratuit, des annonces sont diffusées par Google Ireland Ltd / Google LLC (AdSense).
          Lors de votre première visite, un bandeau de consentement géré par Google (plateforme de gestion du consentement certifiée Google / IAB TCF) vous permet
          d'<strong>accepter ou de refuser</strong> les cookies publicitaires, aussi simplement l'un que l'autre.
          Si vous refusez, aucun cookie publicitaire n'est déposé à des fins de personnalisation ; des annonces non personnalisées ou limitées peuvent s'afficher.
          Fermer le bandeau ou continuer à naviguer ne vaut pas acceptation.
        </P>
        <P>
          Des fournisseurs tiers, dont Google, utilisent des cookies pour diffuser des annonces en fonction de vos visites précédentes sur ce site
          ou sur d'autres sites. Les cookies publicitaires de Google lui permettent, ainsi qu'à ses partenaires, de vous proposer des annonces
          basées sur cette navigation. Vous pouvez désactiver la publicité personnalisée dans les{' '}
          <A href="https://adssettings.google.com/">paramètres des annonces Google</A>, ou les cookies de fournisseurs tiers sur{' '}
          <A href="https://www.youronlinechoices.com/fr/">youronlinechoices.com</A>.
          Les annonces sont signalées par la mention « PUBLICITÉ ». Leur contenu relève de la responsabilité des annonceurs.
        </P>
        <H3>Liste des cookies et traceurs</H3>
        <div style={{ overflowX: 'auto' }}>
          <table style={{ borderCollapse: 'collapse', width: '100%', minWidth: '560px' }}>
            <caption style={{ textAlign: 'left', fontSize: '0.8rem', color: MUTED, marginBottom: '6px' }}>
              Traceurs susceptibles d'être utilisés sur meetclean.app
            </caption>
            <thead>
              <tr>
                <th scope="col" style={TH}>Nom</th>
                <th scope="col" style={TH}>Émetteur</th>
                <th scope="col" style={TH}>Finalité</th>
                <th scope="col" style={TH}>Durée</th>
                <th scope="col" style={TH}>Consentement requis</th>
              </tr>
            </thead>
            <tbody>
              {TRACKERS.map((row) => (
                <tr key={row[0]}>
                  {row.map((cell, i) => <td key={i} style={TD}>{cell}</td>)}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <P>
          Base légale : votre consentement (art. 6.1.a RGPD et art. 82 de la loi Informatique et Libertés).
          Votre choix est conservé au maximum 13 mois, puis redemandé. Vous pouvez le modifier à tout moment :
        </P>
        <button
          type="button"
          onClick={onManageCookies}
          style={{ backgroundColor: INK, color: '#ffffff', border: 'none', padding: '10px 16px', fontWeight: '700', fontSize: '0.9rem', cursor: 'pointer', margin: '6px 0 10px 0' }}
        >
          Gérer mes préférences cookies
        </button>
        <P>
          En savoir plus :{' '}
          <A href="https://policies.google.com/technologies/partner-sites?hl=fr">Comment Google utilise les données des sites partenaires</A> ·{' '}
          <A href="https://adssettings.google.com/">Paramètres des annonces Google</A> ·{' '}
          <A href="https://www.cnil.fr/fr/cookies-et-autres-traceurs">CNIL — cookies et traceurs</A>.
        </P>

        {/* 4. MINEURS */}
        <H2 id="mineurs">4. Utilisation par des mineurs</H2>
        <P>
          MeetClean est un outil bureautique destiné à un public professionnel ou étudiant. Il ne demande aucune donnée d'identité et ne nécessite pas de compte.
          En France, un mineur ne peut consentir seul au traitement de ses données qu'à partir de <strong>15 ans</strong>
          (article 45 de la loi Informatique et Libertés, article 8 du RGPD). Si vous avez moins de 15 ans, refusez les cookies publicitaires
          dans le bandeau, ou acceptez-les uniquement avec l'accord d'un titulaire de l'autorité parentale.
        </P>

        {/* 5. DROITS */}
        <H2 id="droits">5. Vos droits</H2>
        <P>
          Vous disposez des droits d'accès, de rectification, d'effacement, de limitation, d'opposition et de portabilité,
          du droit de retirer votre consentement à tout moment, et du droit de définir des directives sur le sort de vos données après votre décès
          (art. 15 à 22 RGPD, art. 85 loi Informatique et Libertés). Écrivez à {contact}.
          Les données de vos notes étant uniquement sur votre appareil, vous les contrôlez directement :
        </P>
        <button
          type="button"
          onClick={onDeleteData}
          style={{ backgroundColor: '#ffffff', color: ACCENT, border: `1.5px solid ${ACCENT}`, padding: '10px 16px', fontWeight: '700', fontSize: '0.85rem', cursor: 'pointer', margin: '6px 0 10px 0' }}
        >
          {deleteLabel}
        </button>
        <P>
          Pour les données traitées par Google à des fins publicitaires, vous pouvez aussi vous adresser directement à Google.
          Si vous estimez que vos droits ne sont pas respectés, vous pouvez déposer une réclamation auprès de la CNIL :{' '}
          <A href="https://www.cnil.fr/fr/plaintes">www.cnil.fr/fr/plaintes</A> — 3 place de Fontenoy, TSA 80715, 75334 Paris Cedex 07.
        </P>

        {/* 6. CGU */}
        <H2 id="conditions">6. Conditions d'utilisation</H2>
        <P>
          MeetClean est fourni gratuitement, sans inscription. Le classement des notes repose sur des règles automatiques :
          il peut se tromper de catégorie ou de responsable. Relisez toujours le compte rendu avant de l'envoyer.
          L'éditeur ne peut être tenu responsable d'une erreur de classement, ni de la perte de données stockées dans votre navigateur
          (par exemple après un nettoyage du navigateur). Pensez à exporter les comptes rendus importants.
        </P>
        <P>
          Les liens vers des sites tiers (Google, CNIL…) sont fournis pour information ; l'éditeur n'est pas responsable de leur contenu.
          Vous vous engagez à ne pas utiliser le service à des fins illicites ni à tenter d'en perturber le fonctionnement.
        </P>
        <P>
          Ces mentions peuvent être mises à jour (évolution de la loi ou du service) ; la date de dernière mise à jour figure en haut de la page.
          Elles sont soumises au droit français. En cas de litige, une solution amiable sera recherchée avant toute action ;
          à défaut, les tribunaux français seront compétents, sous réserve des règles protectrices applicables aux consommateurs.
        </P>

        <div style={{ marginTop: '36px', paddingTop: '20px', borderTop: '1px solid #d0cbc1' }}>
          <a href="/" style={{ backgroundColor: INK, color: '#ffffff', padding: '10px 18px', textDecoration: 'none', fontWeight: '600', fontSize: '0.9rem', display: 'inline-block' }}>
            ← Retourner au générateur de compte rendu
          </a>
        </div>
      </main>
    </div>
  );
}
