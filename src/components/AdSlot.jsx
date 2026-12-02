import { THEME } from '../theme.js';

// Emplacement publicitaire unique, clairement signalé « PUBLICITÉ » (LCEN art. 20).
// Les cookies ne sont déposés que selon le choix fait dans le bandeau de consentement Google.
export default function AdSlot({ label, insRef }) {
  return (
    <div className="no-print" style={{ marginTop: '28px', backgroundColor: THEME.surfaceAlt, border: `1px solid ${THEME.borderSubtle}`, padding: '10px', textAlign: 'center', minHeight: '280px' }}>
      <span style={{ fontSize: '12px', fontWeight: '700', letterSpacing: '0.08em', color: THEME.inkMuted, display: 'block', marginBottom: '6px' }}>{label}</span>
      <ins className="adsbygoogle"
           ref={insRef}
           style={{ display: 'block' }}
           data-ad-client="ca-pub-8413572558669192"
           data-ad-slot="5922839031"
           data-ad-format="auto"
           data-full-width-responsive="true"></ins>
    </div>
  );
}
