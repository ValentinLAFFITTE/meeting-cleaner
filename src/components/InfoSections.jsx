import { THEME } from '../theme.js';

// Démonstration avant / après (contenu éditorial, utile au référencement)
export function BeforeAfter({ t }) {
  return (
    <section className="no-print" style={{ marginTop: '44px', backgroundColor: THEME.surface, border: `2px solid ${THEME.border}`, padding: '24px' }}>
      <h2 style={{ fontSize: '1.25rem', fontWeight: '800', marginTop: 0, marginBottom: '16px', letterSpacing: '-0.02em' }}>
        {t.beforeAfterTitle}
      </h2>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: '16px' }}>
        <div style={{ backgroundColor: THEME.bg, padding: '16px', border: `1px solid ${THEME.borderSubtle}` }}>
          <div style={{ fontSize: '0.72rem', fontWeight: '800', color: THEME.inkMuted, marginBottom: '8px', letterSpacing: '0.05em' }}>
            {t.beforeLabel}
          </div>
          <p style={{ margin: 0, fontFamily: 'monospace', fontSize: '0.85rem', lineHeight: '1.5', color: THEME.ink }}>
            {t.beforeSample}
          </p>
        </div>
        <div style={{ backgroundColor: THEME.bg, padding: '16px', border: `1.5px solid ${THEME.border}` }}>
          <div style={{ fontSize: '0.72rem', fontWeight: '800', color: THEME.accent, marginBottom: '8px', letterSpacing: '0.05em' }}>
            {t.afterLabel}
          </div>
          <ul style={{ margin: 0, paddingLeft: '16px', fontSize: '0.84rem', lineHeight: '1.6', color: THEME.ink }}>
            {t.afterSample.map((line, i) => (
              <li key={i} style={{ marginBottom: '4px', fontWeight: '500' }}>{line}</li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}

// Guide méthodologique + FAQ
export function GuideAndFaq({ t }) {
  return (
    <>
      <section id="guide-methodo" className="no-print" style={{ marginTop: '28px', backgroundColor: THEME.surface, border: `2px solid ${THEME.border}`, padding: '28px' }}>
        <h2 style={{ fontSize: '1.35rem', fontWeight: '800', marginTop: 0, marginBottom: '10px', letterSpacing: '-0.02em' }}>
          {t.guideTitle}
        </h2>
        <p style={{ color: THEME.inkMuted, fontSize: '0.95rem', lineHeight: '1.6', marginBottom: '24px' }}>
          {t.guideIntro}
        </p>

        <div style={{ display: 'grid', gap: '16px' }}>
          {t.guideCards.map((card, idx) => (
            <article key={idx} style={{ backgroundColor: THEME.bg, border: `1px solid ${THEME.border}`, padding: '18px' }}>
              <div style={{ fontSize: '0.72rem', fontWeight: '800', color: THEME.accent, letterSpacing: '0.06em', marginBottom: '4px' }}>
                {card.step}
              </div>
              <h3 style={{ fontSize: '1.05rem', fontWeight: '800', margin: '0 0 8px 0' }}>
                {card.title}
              </h3>
              <p style={{ margin: 0, color: THEME.inkMuted, fontSize: '0.9rem', lineHeight: '1.55' }}>
                {card.text}
              </p>
            </article>
          ))}
        </div>

        <div style={{ marginTop: '24px', backgroundColor: THEME.surfaceAlt, padding: '18px', borderLeft: `4px solid ${THEME.ink}` }}>
          <h3 style={{ fontSize: '0.95rem', fontWeight: '800', margin: '0 0 6px 0' }}>{t.templateTitle}</h3>
          <p style={{ fontSize: '0.85rem', color: THEME.inkMuted, margin: '0 0 10px 0' }}>{t.templateDesc}</p>
          <pre style={{ margin: 0, backgroundColor: THEME.surface, padding: '12px', border: `1px solid ${THEME.borderSubtle}`, fontSize: '0.8rem', overflowX: 'auto', lineHeight: '1.5' }}>
{`[Prénom] doit [verbe d'action] avant [jour/date].
[Prénom] -> [verbe à l'infinitif] (@Responsable).
Décidé : validation du budget à [montant €].
Attention : blocage ou retard sur [sujet technique].`}
          </pre>
        </div>
      </section>

      {/* SECTION 3 : FAQ Technique détaillée */}
      <section className="no-print" style={{ marginTop: '28px', backgroundColor: THEME.surface, border: `2px solid ${THEME.border}`, padding: '28px' }}>
        <h2 style={{ fontSize: '1.3rem', fontWeight: '800', marginTop: 0, marginBottom: '20px', letterSpacing: '-0.02em' }}>
          {t.faqTitle}
        </h2>
        <div style={{ display: 'grid', gap: '18px' }}>
          {t.faq.map((item, idx) => (
            <div key={idx} style={{ borderBottom: idx < t.faq.length - 1 ? `1px solid ${THEME.borderSubtle}` : 'none', paddingBottom: idx < t.faq.length - 1 ? '16px' : 0 }}>
              <h3 style={{ fontSize: '1rem', fontWeight: '700', color: THEME.ink, margin: '0 0 6px 0' }}>
                {item.q}
              </h3>
              <p style={{ margin: 0, color: THEME.inkMuted, fontSize: '0.9rem', lineHeight: '1.55' }}>
                {item.a}
              </p>
            </div>
          ))}
        </div>
      </section>
    </>
  );
}
