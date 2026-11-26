import { formatTimer, dateLabel } from '../lib/exporters.js';

// Version imprimable / PDF du compte rendu (visible uniquement avec Ctrl+P)
export default function PrintView({ items, meetingTitle, participants, absents, secondsElapsed, lang, t }) {
  const getDateLabel = (category) => dateLabel(category, lang);
  return (
    <div className="print-only">
      <div style={{ borderBottom: '3px solid #1c1c21', paddingBottom: '14px', marginBottom: '20px', display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end' }}>
        <div>
          <div style={{ fontSize: '10px', fontWeight: '800', color: '#b5432c', letterSpacing: '0.1em', textTransform: 'uppercase' }}>
            COMPTE RENDU DE RÉUNION • MEETCLEAN
          </div>
          <h1 style={{ fontSize: '22px', fontWeight: '800', margin: '4px 0 0 0', color: '#1c1c21' }}>
            {meetingTitle}
          </h1>
          {participants.trim() && (
            <div style={{ fontSize: '11px', color: '#1c1c21', marginTop: '6px' }}>
              <strong>Présents :</strong> {participants}
            </div>
          )}
          {absents.trim() && (
            <div style={{ fontSize: '11px', color: '#4a4a54', marginTop: '2px' }}>
              <strong>Excusés / Absents :</strong> {absents}
            </div>
          )}
        </div>
        <div style={{ textAlign: 'right', fontSize: '12px', color: '#4a4a54' }}>
          <div><strong>Date :</strong> {new Date().toLocaleDateString(lang === 'fr' ? 'fr-FR' : 'en-US', { day: '2-digit', month: 'long', year: 'numeric' })}</div>
          {secondsElapsed > 0 && <div><strong>Durée :</strong> {formatTimer(secondsElapsed)}</div>}
        </div>
      </div>

      {Object.keys(t.categories).map(catKey => {
        const cat = t.categories[catKey];
        const catItems = items.filter(i => i.category === catKey);
        if (catItems.length === 0) return null;

        return (
          <div key={catKey} style={{ marginBottom: '20px', pageBreakInside: 'avoid' }}>
            <h2 style={{ fontSize: '13px', fontWeight: '800', color: cat.exportColor, borderBottom: `2px solid ${cat.exportColor}`, paddingBottom: '4px', marginBottom: '10px', textTransform: 'uppercase', letterSpacing: '0.04em' }}>
              {cat.tag}. <u>{cat.label}</u> ({catItems.length})
            </h2>
            <div style={{ display: 'grid', gap: '8px' }}>
              {catItems.map(item => (
                <div key={item.id} style={{ padding: '9px 12px', backgroundColor: cat.exportBg, border: `1px solid ${cat.exportBorder}`, borderLeft: `4px solid ${cat.exportColor}` }}>
                  <div style={{
                    fontSize: '13px',
                    fontWeight: item.isBold ? '800' : '600',
                    color: '#1c1c21',
                    textDecoration: [item.done ? 'line-through' : '', item.isUnderline ? 'underline' : ''].filter(Boolean).join(' ') || 'none'
                  }}>
                    {catKey === 'actions' ? (item.done ? '[x] ' : '[ ] ') : '• '}
                    {item.text}
                  </div>
                  {(item.assignee || item.deadline || item.budget) && (
                    <div style={{ marginTop: '5px', fontSize: '11px', color: '#4a4a54', fontWeight: '600' }}>
                      {[
                        item.assignee ? `Resp : ${item.assignee}` : '',
                        item.deadline ? `${getDateLabel(item.category)} : ${item.deadline}` : '',
                        item.budget ? `Budget : ${item.budget}` : ''
                      ].filter(Boolean).join('  |  ')}
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>
        );
      })}

      <div style={{ marginTop: '28px', paddingTop: '10px', borderTop: '1px solid #d0cbc1', fontSize: '10px', color: '#4a4a54', display: 'flex', justifyContent: 'space-between' }}>
        <span>Document généré via <strong>meetclean.app</strong></span>
        <span>Sans IA • Traitement local</span>
      </div>
    </div>
  );
}
