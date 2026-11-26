// Génération des exports (Markdown, Word, e-mail) — fonctions pures + téléchargement.

export const escapeHtml = (str) => {
  if (!str) return '';
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
};

export const formatTimer = (totalSec) => {
  const mins = Math.floor(totalSec / 60);
  const secs = totalSec % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
};

// Libellé dynamique : "Période" pour une décision (ex: Q3), "Échéance" pour une action
export const dateLabel = (category, lang) => {
  if (category === 'decisions') return lang === 'fr' ? 'Période' : 'Period';
  return lang === 'fr' ? 'Échéance' : 'Deadline';
};

/** ctx = { items, meetingTitle, participants, absents, secondsElapsed, lang, t } */
export function generateMarkdown(ctx) {
  const { items, meetingTitle, participants, absents, secondsElapsed, lang, t } = ctx;
  const getDateLabel = (category) => dateLabel(category, lang);
  const dateStr = new Date().toLocaleDateString(lang === 'fr' ? 'fr-FR' : 'en-US');
  const summary = items.filter(i => i.category === 'summary');
  const decisions = items.filter(i => i.category === 'decisions');
  const actions = items.filter(i => i.category === 'actions');
  const risks = items.filter(i => i.category === 'risks');

  const mdFormat = (i) => {
    let txt = i.text;
    if (i.isUnderline) txt = `<u>${txt}</u>`;
    if (i.isBold) txt = `**${txt}**`;
    if (i.done) txt = `~~${txt}~~`;
    return txt;
  };

  const metaBlock = [
    participants.trim() ? `- **${lang === 'fr' ? 'Présents' : 'Present'} :** ${participants.trim()}` : '',
    absents.trim() ? `- **${lang === 'fr' ? 'Excusés / Absents' : 'Absent'} :** ${absents.trim()}` : '',
    secondsElapsed > 0 ? `- **${lang === 'fr' ? 'Durée de la réunion' : 'Duration'} :** ${formatTimer(secondsElapsed)}` : ''
  ].filter(Boolean).join('\n');

  return `# ${meetingTitle}
*${lang === 'fr' ? 'Structuré via MeetClean le' : 'Structured via MeetClean on'} ${dateStr}*
${metaBlock ? `\n${metaBlock}\n` : ''}
## ${t.categories.actions.label}
${actions.length > 0 ? actions.map(i => `- [${i.done ? 'x' : ' '}] ${mdFormat(i)}${i.assignee ? ` **[Resp: ${i.assignee}]**` : ''}${i.deadline ? ` *(${getDateLabel('actions')}: ${i.deadline})*` : ''}${i.budget ? ` **[Budget: ${i.budget}]**` : ''}`).join('\n') : `_${t.emptyCategory}_`}

## ${t.categories.decisions.label}
${decisions.length > 0 ? decisions.map(i => `- ${mdFormat(i)}${i.deadline ? ` *(${getDateLabel('decisions')}: ${i.deadline})*` : ''}${i.budget ? ` **[Budget: ${i.budget}]**` : ''}`).join('\n') : `_${t.emptyCategory}_`}

## ${t.categories.risks.label}
${risks.length > 0 ? risks.map(i => `- ${mdFormat(i)}${i.assignee ? ` **[Resp: ${i.assignee}]**` : ''}`).join('\n') : `_${t.emptyCategory}_`}

## ${t.categories.summary.label}
${summary.length > 0 ? summary.map(i => `- ${mdFormat(i)}`).join('\n') : `_${t.emptyCategory}_`}
`;
}

export function buildWordHtml(ctx) {
  const { items, meetingTitle, participants, absents, secondsElapsed, lang, t } = ctx;
  const getDateLabel = (category) => dateLabel(category, lang);
  const dateStr = new Date().toLocaleDateString(lang === 'fr' ? 'fr-FR' : 'en-US', {
    day: '2-digit', month: 'long', year: 'numeric'
  });

  const actions = items.filter(i => i.category === 'actions');
  const decisions = items.filter(i => i.category === 'decisions');
  const risks = items.filter(i => i.category === 'risks');
  const summary = items.filter(i => i.category === 'summary');

  const safeTitle = escapeHtml(meetingTitle);
  const safeParticipants = escapeHtml(participants);
  const safeAbsents = escapeHtml(absents);

  const renderBadgesDocx = (item) => {
    const badges = [];
    if (item.assignee) badges.push(`Resp : <u>${escapeHtml(item.assignee)}</u>`);
    if (item.deadline) badges.push(`${getDateLabel(item.category)} : <u>${escapeHtml(item.deadline)}</u>`);
    if (item.budget) badges.push(`Budget : <u>${escapeHtml(item.budget)}</u>`);
    return badges.length > 0
      ? `<div style="font-size:10pt; color:#4a4a54; margin-top:4px;">${badges.join(' &nbsp;|&nbsp; ')}</div>`
      : '';
  };

  const formatDocxItem = (item) => {
    let txt = escapeHtml(item.text);
    if (txt.includes(' : ')) {
      const parts = txt.split(' : ');
      txt = `<b style="text-decoration:underline;">${parts[0]} :</b> <span style="font-weight:${item.isBold ? 'bold' : 'normal'};">${parts.slice(1).join(' : ')}</span>`;
    } else if (item.isBold) {
      txt = `<b>${txt}</b>`;
    }
    if (item.isUnderline) txt = `<u>${txt}</u>`;
    if (item.done) txt = `<s style="color:#6b7280;">${txt}</s>`;
    return txt;
  };

  const docxHtml = `
    <html xmlns:o='urn:schemas-microsoft-com:office:office' xmlns:w='urn:schemas-microsoft-com:office:word' xmlns='http://www.w3.org/TR/REC-html40'>
    <head>
      <meta charset='utf-8'>
      <title>${safeTitle}</title>
    </head>
    <body style="font-family: Arial, Helvetica, sans-serif; color: #1c1c21; line-height: 1.5;">
      <div style="border: 2px solid #1c1c21; background-color: #f4f1ea; padding: 16px; margin-bottom: 24px;">
        <div style="font-size: 9pt; font-weight: bold; color: #b5432c; text-transform: uppercase;">COMPTE RENDU DE RÉUNION • MEETCLEAN</div>
        <h1 style="margin: 4px 0 6px 0; font-size: 18pt; color: #1c1c21;">${safeTitle}</h1>
        <div style="font-size: 10pt; color: #4a4a54;">
          <b>Date d'édition :</b> ${dateStr}${secondsElapsed > 0 ? ` &nbsp;|&nbsp; <b>Durée :</b> ${formatTimer(secondsElapsed)}` : ''} &nbsp;|&nbsp; <b>${actions.length} Action(s)</b> &nbsp;|&nbsp; <b>${decisions.length} Décision(s)</b> &nbsp;|&nbsp; <b>${risks.length} Vigilance(s)</b>
        </div>
        ${participants.trim() ? `<div style="font-size: 10pt; color: #1c1c21; margin-top: 6px;"><b>Présents :</b> ${safeParticipants}</div>` : ''}
        ${absents.trim() ? `<div style="font-size: 10pt; color: #4a4a54; margin-top: 2px;"><b>Excusés / Absents :</b> ${safeAbsents}</div>` : ''}
      </div>

      <h2 style="font-size: 13pt; color: #b5432c; border-bottom: 2px solid #b5432c; padding-bottom: 4px; text-transform: uppercase;">
01. <u>${t.categories.actions.label}</u> (${actions.length})
      </h2>
      ${actions.length > 0 ? actions.map(i => `
        <div style="background-color: #fdf3f1; border-left: 4px solid #b5432c; padding: 8px 12px; margin-bottom: 8px;">
          <div style="font-size: 11pt;">${i.done ? '[x] ' : '[ ] '}${formatDocxItem(i)}</div>
          ${renderBadgesDocx(i)}
        </div>
      `).join('') : `<p style="color:#666; font-style:italic;">${t.emptyCategory}</p>`}

      <h2 style="font-size: 13pt; color: #15803d; border-bottom: 2px solid #15803d; padding-bottom: 4px; text-transform: uppercase; margin-top: 20px;">
02. <u>${t.categories.decisions.label}</u> (${decisions.length})
      </h2>
      ${decisions.length > 0 ? decisions.map(i => `
        <div style="background-color: #f0fdf4; border-left: 4px solid #15803d; padding: 8px 12px; margin-bottom: 8px;">
          <div style="font-size: 11pt;">• ${formatDocxItem(i)}</div>
          ${renderBadgesDocx(i)}
        </div>
      `).join('') : `<p style="color:#666; font-style:italic;">${t.emptyCategory}</p>`}

      <h2 style="font-size: 13pt; color: #b91c1c; border-bottom: 2px solid #b91c1c; padding-bottom: 4px; text-transform: uppercase; margin-top: 20px;">
03. <u>${t.categories.risks.label}</u> (${risks.length})
      </h2>
      ${risks.length > 0 ? risks.map(i => `
        <div style="background-color: #fef2f2; border-left: 4px solid #b91c1c; padding: 8px 12px; margin-bottom: 8px;">
          <div style="font-size: 11pt; color: #991b1b;">• ${formatDocxItem(i)}</div>
          ${renderBadgesDocx(i)}
        </div>
      `).join('') : `<p style="color:#666; font-style:italic;">${t.emptyCategory}</p>`}

      <h2 style="font-size: 13pt; color: #1d4ed8; border-bottom: 2px solid #1d4ed8; padding-bottom: 4px; text-transform: uppercase; margin-top: 20px;">
04. <u>${t.categories.summary.label}</u> (${summary.length})
      </h2>
      ${summary.length > 0 ? summary.map(i => `
        <div style="background-color: #eff6ff; border-left: 4px solid #1d4ed8; padding: 8px 12px; margin-bottom: 8px;">
          <div style="font-size: 11pt;">• ${formatDocxItem(i)}</div>
        </div>
      `).join('') : `<p style="color:#666; font-style:italic;">${t.emptyCategory}</p>`}

      <hr style="border:none; border-top:1px solid #d0cbc1; margin-top:28px;">
      <p style="font-size:9pt; color:#4a4a54;">Document structuré via <b>meetclean.app</b></p>
    </body>
    </html>
  `;

  return docxHtml;
}

export function buildEmail(ctx) {
  const { items, meetingTitle, participants, absents, secondsElapsed, lang, t } = ctx;
  const getDateLabel = (category) => dateLabel(category, lang);
  const dateStr = new Date().toLocaleDateString(lang === 'fr' ? 'fr-FR' : 'en-US', {
    day: '2-digit', month: 'long', year: 'numeric'
  });

  const actions = items.filter(i => i.category === 'actions');
  const decisions = items.filter(i => i.category === 'decisions');
  const risks = items.filter(i => i.category === 'risks');
  const summary = items.filter(i => i.category === 'summary');

  const safeTitle = escapeHtml(meetingTitle);
  const safeParticipants = escapeHtml(participants);
  const safeAbsents = escapeHtml(absents);

  const plainText = `${lang === 'fr' ? 'Bonjour à tous,\n\nVeuillez trouver ci-dessous le compte rendu structuré de notre réunion :' : 'Hello everyone,\n\nPlease find below the structured minutes from our meeting:'}

==================================================
${meetingTitle.toUpperCase()} (${dateStr}${secondsElapsed > 0 ? ` — Durée : ${formatTimer(secondsElapsed)}` : ''})
${participants.trim() ? `Présents : ${participants.trim()}\n` : ''}${absents.trim() ? `Excusés : ${absents.trim()}\n` : ''}==================================================

01. ${t.categories.actions.label} (${actions.length})
--------------------------------------------------
${actions.length > 0 ? actions.map(i => `${i.done ? '[x]' : '[ ]'} ${i.text}${i.assignee ? ` | Resp : ${i.assignee}` : ''}${i.deadline ? ` | ${getDateLabel('actions')} : ${i.deadline}` : ''}${i.budget ? ` | Budget : ${i.budget}` : ''}`).join('\n') : `- ${t.emptyCategory}`}

02. ${t.categories.decisions.label} (${decisions.length})
--------------------------------------------------
${decisions.length > 0 ? decisions.map(i => `• ${i.text}${i.deadline ? ` | ${getDateLabel('decisions')} : ${i.deadline}` : ''}${i.budget ? ` | Budget : ${i.budget}` : ''}`).join('\n') : `- ${t.emptyCategory}`}

03. ${t.categories.risks.label} (${risks.length})
--------------------------------------------------
${risks.length > 0 ? risks.map(i => `• ${i.text}`).join('\n') : `- ${t.emptyCategory}`}

04. ${t.categories.summary.label} (${summary.length})
--------------------------------------------------
${summary.length > 0 ? summary.map(i => `• ${i.text}`).join('\n') : `- ${t.emptyCategory}`}

${lang === 'fr' ? 'Bien cordialement,' : 'Best regards,'}`;

  const renderHtmlBadges = (item) => {
    const badges = [];
    if (item.assignee) {
      badges.push(`<span style="display:inline-block; background-color:#eff6ff; color:#1e40af; border:1px solid #bfdbfe; padding:2px 8px; border-radius:3px; font-size:12px; font-weight:700; margin-right:6px;">Resp : <u>${escapeHtml(item.assignee)}</u></span>`);
    }
    if (item.deadline) {
      badges.push(`<span style="display:inline-block; background-color:#fef3c7; color:#92400e; border:1px solid #fde68a; padding:2px 8px; border-radius:3px; font-size:12px; font-weight:700; margin-right:6px;">${getDateLabel(item.category)} : <u>${escapeHtml(item.deadline)}</u></span>`);
    }
    if (item.budget) {
      badges.push(`<span style="display:inline-block; background-color:#dcfce7; color:#166534; border:1px solid #bbf7d0; padding:2px 8px; border-radius:3px; font-size:12px; font-weight:800;">Budget : <u>${escapeHtml(item.budget)}</u></span>`);
    }
    return badges.length > 0 ? `<div style="margin-top:6px;">${badges.join(' ')}</div>` : '';
  };

  const formatRichItem = (item) => {
    const text = escapeHtml(item.text);
    let inner = text;
    if (text.includes(' : ')) {
      const parts = text.split(' : ');
      inner = `<strong style="color:#1c1c21; text-decoration:underline;">${parts[0]} :</strong> <span style="color:#1c1c21; font-weight:${item.isBold ? '800' : '600'};">${parts.slice(1).join(' : ')}</span>`;
    } else {
      inner = `<span style="color:#1c1c21; font-weight:${item.isBold ? '800' : '600'};">${text}</span>`;
    }
    if (item.isUnderline) inner = `<u>${inner}</u>`;
    if (item.done) inner = `<s style="color:#6b7280;">${inner}</s>`;
    return inner;
  };

  const htmlContent = `
<div style="font-family: Arial, Helvetica, sans-serif; color: #1c1c21; max-width: 720px; line-height: 1.5; font-size: 14px;">
<p style="margin-bottom: 16px;">${lang === 'fr' ? 'Bonjour à tous,<br><br>Veuillez trouver ci-dessous la synthèse opérationnelle et le plan d’action de notre réunion :' : 'Hello everyone,<br><br>Please find below the operational summary and action plan from our meeting:'}</p>

<div style="border: 2px solid #1c1c21; background-color: #f4f1ea; padding: 16px 20px; margin-bottom: 20px;">
  <div style="font-size: 11px; font-weight: 800; color: #b5432c; letter-spacing: 1px; text-transform: uppercase;">COMPTE RENDU DE RÉUNION • MEETCLEAN</div>
  <h1 style="margin: 4px 0 6px 0; font-size: 20px; color: #1c1c21;">${safeTitle}</h1>
  <div style="font-size: 12px; color: #4a4a54;">Date : ${dateStr}${secondsElapsed > 0 ? ` &nbsp;|&nbsp; <strong>Durée :</strong> ${formatTimer(secondsElapsed)}` : ''} &nbsp;|&nbsp; <strong>${actions.length} Action(s)</strong> &nbsp;|&nbsp; <strong>${decisions.length} Décision(s)</strong> &nbsp;|&nbsp; <strong>${risks.length} Point(s) de vigilance</strong></div>
  ${participants.trim() ? `<div style="font-size: 12px; color: #1c1c21; margin-top: 8px; padding-top: 6px; border-top: 1px solid #d0cbc1;"><strong>Présents :</strong> ${safeParticipants}</div>` : ''}
  ${absents.trim() ? `<div style="font-size: 12px; color: #4a4a54; margin-top: 2px;"><strong>Excusés / Absents :</strong> ${safeAbsents}</div>` : ''}
</div>

<div style="margin-bottom: 22px;">
  <h2 style="font-size: 15px; color: #b5432c; border-bottom: 2px solid #b5432c; padding-bottom: 5px; margin: 0 0 12px 0; text-transform: uppercase;">
01. <u>${t.categories.actions.label}</u> (${actions.length})
  </h2>
  ${actions.length > 0 ? actions.map(i => `
    <div style="background-color: #fdf3f1; border-left: 4px solid #b5432c; padding: 10px 14px; margin-bottom: 8px;">
      <div style="font-size: 14px;">
        ${i.done ? '[x]' : '[ ]'} ${formatRichItem(i)}
      </div>
      ${renderHtmlBadges(i)}
    </div>
  `).join('') : `<p style="color:#6b7280; font-style:italic; margin:4px 0;">${t.emptyCategory}</p>`}
</div>

<div style="margin-bottom: 22px;">
  <h2 style="font-size: 15px; color: #15803d; border-bottom: 2px solid #15803d; padding-bottom: 5px; margin: 0 0 12px 0; text-transform: uppercase;">
02. <u>${t.categories.decisions.label}</u> (${decisions.length})
  </h2>
  ${decisions.length > 0 ? decisions.map(i => `
    <div style="background-color: #f0fdf4; border-left: 4px solid #15803d; padding: 10px 14px; margin-bottom: 8px;">
      <div style="font-size: 14px;">• ${formatRichItem(i)}</div>
      ${renderHtmlBadges(i)}
    </div>
  `).join('') : `<p style="color:#6b7280; font-style:italic; margin:4px 0;">${t.emptyCategory}</p>`}
</div>

<div style="margin-bottom: 22px;">
  <h2 style="font-size: 15px; color: #b91c1c; border-bottom: 2px solid #b91c1c; padding-bottom: 5px; margin: 0 0 12px 0; text-transform: uppercase;">
03. <u>${t.categories.risks.label}</u> (${risks.length})
  </h2>
  ${risks.length > 0 ? risks.map(i => `
    <div style="background-color: #fef2f2; border-left: 4px solid #b91c1c; padding: 10px 14px; margin-bottom: 8px;">
      <div style="font-size: 14px; color: #991b1b;">• ${formatRichItem(i)}</div>
      ${renderHtmlBadges(i)}
    </div>
  `).join('') : `<p style="color:#6b7280; font-style:italic; margin:4px 0;">${t.emptyCategory}</p>`}
</div>

<div style="margin-bottom: 22px;">
  <h2 style="font-size: 15px; color: #1d4ed8; border-bottom: 2px solid #1d4ed8; padding-bottom: 5px; margin: 0 0 12px 0; text-transform: uppercase;">
04. <u>${t.categories.summary.label}</u> (${summary.length})
  </h2>
  ${summary.length > 0 ? summary.map(i => `
    <div style="background-color: #eff6ff; border-left: 4px solid #1d4ed8; padding: 10px 14px; margin-bottom: 8px;">
      <div style="font-size: 14px;">• ${formatRichItem(i)}</div>
    </div>
  `).join('') : `<p style="color:#6b7280; font-style:italic; margin:4px 0;">${t.emptyCategory}</p>`}
</div>

<p style="margin-top: 24px; color: #1c1c21;">${lang === 'fr' ? 'Bien cordialement,' : 'Best regards,'}</p>
<hr style="border: none; border-top: 1px solid #d0cbc1; margin: 16px 0 8px 0;">
<p style="font-size: 11px; color: #4a4a54; margin: 0;">Compte rendu structuré via <a href="https://meetclean.app" style="color: #b5432c; font-weight: bold;">meetclean.app</a></p>
</div>`;

  return { html: htmlContent, plain: plainText };
}

export function downloadFile(content, filename, mimeType) {
  const blob = new Blob(content, { type: mimeType });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.setAttribute('download', filename);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}
