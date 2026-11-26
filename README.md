# MeetClean — Générateur de compte rendu de réunion gratuit

**MeetClean** ([meetclean.app](https://meetclean.app)) est un utilitaire bureautique local qui transforme des notes de réunion prises en vrac en un compte rendu structuré : plan d'action (To-Do), décisions actées, points de vigilance et synthèse. Sans création de compte et sans IA générative, il garantit un résultat fidèle et identique à chaque fois.

## Fonctionnalités principales

- **Analyse grammaticale sans IA :** Extraction automatique des actions, responsables, échéances (`avant vendredi prochain`), périodes (`Q3`) et budgets (`15000€`, `12k€`).
- **4 formats d'export immédiats :**
  - **Format E-mail riche :** Copie directe avec mise en forme couleur pour Gmail et Outlook.
  - **Export Word (`.doc`) :** Téléchargement direct d'un document éditable sans dépendance externe.
  - **Export PDF / Impression :** Mise en page dédiée prête à imprimer (`Ctrl+P`).
  - **Export Markdown (`.md`) :** Pour Notion, Obsidian ou Slack.
- **Gestionnaire de sessions & Chronomètre :** Sauvegarde jusqu'à 8 sessions dans le navigateur et mesure la durée de la réunion.

## Confidentialité et traitement des données

- **Saisie et collage clavier (100 % local) :** Toutes vos notes, listes de participants et sessions sont traitées exclusivement en JavaScript dans votre navigateur et stockées dans son espace local (`localStorage`). Aucune note n'est envoyée vers un serveur externe. Un bouton « Supprimer mes données locales » permet de vider intégralement le stockage du navigateur en un clic.
- **Dictée vocale (optionnelle) :** Le bouton « Dicter » utilise l'API native `Web Speech API` (`SpeechRecognition`) de votre navigateur. Sur des navigateurs comme Chrome, Edge ou Safari, le flux audio utilise le service de reconnaissance vocale du fournisseur du navigateur.

## Installation et développement local

```bash
# Installer les dépendances
npm install

# Lancer le serveur de développement
npm run dev

# Compiler pour la production
npm run build

# Lancer les tests du moteur et des exports
npm test
```

## Structure du code

```
src/
  App.jsx                 état de l'application et éditeur
  theme.js / i18n.js      couleurs et textes FR / EN
  lib/parser.js           moteur de structuration (pur, testé)
  lib/exporters.js        exports Markdown, Word, e-mail
  components/             LegalPage, PrintView, InfoSections, AdSlot, SiteFooter, AutoResizeTextarea
```

## Conformité (France / UE)

- **Police Inter auto-hébergée** (`@fontsource-variable/inter`) : aucun appel à Google Fonts, donc aucune adresse IP transmise à Google sans consentement.
- **Mentions légales & politique de confidentialité** : `src/components/LegalPage.jsx`, accessibles sur `/mentions-legales` (et `/privacy`).
  ⚠️ Remplir l'objet `LEGAL` (statut, adresse, e-mail, téléphone, SIRET) avant la mise en production.
- **Cookies publicitaires** : le consentement est géré par le message RGPD de Google (AdSense > Confidentialité et messages), qui doit être **activé** pour l'UE. Le lien « Gérer les cookies » en pied de page le réaffiche.
- **Dictée vocale** : l'utilisateur est informé que l'audio peut partir chez l'éditeur du navigateur *avant* l'activation du micro.
- **En-têtes de sécurité** : définis dans `vercel.json`.
