import { THEME } from '../theme.js';

// Pied de page : pages guides, mentions légales, cookies, suppression des données locales
export default function SiteFooter({ t, onManageCookies, onDeleteData }) {
  return (
    <footer style={{ borderTop: `2px solid ${THEME.border}`, backgroundColor: THEME.surface, textAlign: 'center', padding: '24px 20px', color: THEME.inkMuted, fontSize: '0.84rem', display: 'flex', justifyContent: 'center', gap: '14px', flexWrap: 'wrap', alignItems: 'center' }} className="no-print">
      <span style={{ fontWeight: '700', color: THEME.ink }}>{t.footer}</span>
      <span>•</span>
      <a href="/modele-compte-rendu-reunion" style={{ color: THEME.inkMuted, textDecoration: 'underline' }}>Modèle de compte rendu</a>
      <span>•</span>
      <a href="/exemple-compte-rendu-reunion" style={{ color: THEME.inkMuted, textDecoration: 'underline' }}>Exemples</a>
      <span>•</span>
      <a href="/guide-compte-rendu-reunion" style={{ color: THEME.inkMuted, textDecoration: 'underline' }}>Guide pratique</a>
      <span>•</span>
      <a href="/plan-d-action-reunion" style={{ color: THEME.inkMuted, textDecoration: 'underline' }}>Plan d'action</a>
      <span>•</span>
      <a href="/a-propos" style={{ color: THEME.inkMuted, textDecoration: 'underline' }}>À propos</a>
      <span>•</span>
      <a href="/contact" style={{ color: THEME.inkMuted, textDecoration: 'underline' }}>Contact</a>
      <span>•</span>
      <a href="/mentions-legales" style={{ color: THEME.inkMuted, textDecoration: 'underline' }}>{t.privacyLink}</a>
      <span>•</span>
      <button
        type="button"
        onClick={onManageCookies}
        style={{ background: 'transparent', border: 'none', color: THEME.inkMuted, textDecoration: 'underline', cursor: 'pointer', fontSize: '0.84rem', padding: 0, fontFamily: 'inherit' }}
      >
        {t.cookiesLink}
      </button>
      <span>•</span>
      <button
        type="button"
        onClick={onDeleteData}
        style={{ background: 'transparent', border: 'none', color: THEME.inkMuted, textDecoration: 'underline', cursor: 'pointer', fontSize: '0.84rem', padding: 0, fontFamily: 'inherit' }}
      >
        {t.deleteAllDataBtn}
      </button>
    </footer>
  );
}
