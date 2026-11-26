// Moteur de structuration des notes : règles fixes, sans IA, 100 % local.
// Module pur (aucune dépendance React / navigateur) : testable avec `npm test`.

const ABBREVIATIONS = {
  "\\bpb\\b": "problème",
  "\\bpbs\\b": "problèmes",
  "\\brdv\\b": "rendez-vous",
  "\\breu\\b": "réunion",
  "\\bcr\\b": "compte-rendu",
  "\\bauj\\b": "aujourd'hui",
  "\\bds\\b": "dans",
  "\\bpr\\b": "pour",
  "\\bttc\\b": "TTC",
  "\\bht\\b": "HT",
  "\\bfo\\b": "il faut",
  "\\bfaut\\b": "il faut",
  "\\bnvlle\\b": "nouvelle",
  "\\bnv\\b": "nouveau",
  "\\bcp\\b": "beaucoup",
  "\\bpcq\\b": "parce que",
  "\\bparceque\\b": "parce que",
  "\\bcad\\b": "c'est-à-dire",
  "\\bdev\\b": "développement",
  "\\bprod\\b": "production",
  "\\brh\\b": "RH",
  "\\bcompta\\b": "comptabilité"
};

const VERB_TO_INFINITIVE = {
  "achète": "Acheter",
  "achete": "Acheter",
  "refait": "Refaire",
  "refaire": "Refaire",
  "envoie": "Envoyer",
  "envoyer": "Envoyer",
  "prépare": "Préparer",
  "prepare": "Préparer",
  "relance": "Relancer",
  "relancer": "Relancer",
  "appelle": "Appeler",
  "contacte": "Contacter",
  "vérifie": "Vérifier",
  "verifie": "Vérifier",
  "corrige": "Corriger",
  "teste": "Tester",
  "rédige": "Rédiger",
  "planifie": "Planifier",
  "organise": "Organiser",
  "termine": "Terminer",
  "finit": "Finaliser",
  "livre": "Livrer",
  "déploie": "Déployer",
  "chiffre": "Chiffrer",
  "valide": "Valider"
};

export const KEYWORDS = {
  fr: {
    actions: [
      "doit", "doivent", "devra", "devront", "il faut", "faut que", "à faire", "todo", "to-do", "to do",
      "action", "tâche", "mission", "chargé de", "charge de", "s'occupe de", "s'occuper de", "va faire",
      "penser à", "pensez à", "ne pas oublier", "envoyer", "préparer", "rédiger", "appeler", "contacter",
      "relancer", "vérifier", "tester", "corriger", "fixer", "acheter", "commander", "planifier", "organiser",
      "créer", "mettre à jour", "maj", "modifier", "refaire", "terminer", "finir", "livrer", "déployer",
      "présenter", "former", "recruter", "embaucher", "payer", "facturer", "devis", "relance", "urgent",
      "impératif", "priorité", "prioritaire", "d'ici", "avant le", "avant ", "pour lundi", "pour mardi",
      "pour mercredi", "pour jeudi", "pour vendredi", "semaine prochaine", "demain", "ce soir", "asap"
    ],
    decisions: [
      "décidé", "décision", "validé", "validation", "accord", "d'accord", "ok pour", "okay pour", "approuvé",
      "retenu", "choisi", "choix", "adopté", "confirmé", "acté", "fixé", "arrêté", "conclu", "tranché",
      "voté", "accepté", "signé", "officiel", "on part sur", "on garde", "on change", "on passe sur",
      "abandonné", "annulé", "reporté", "rejeté", "refusé", "budget validé", "go pour", "feu vert"
    ],
    risks: [
      "problème", "souci", "bug", "erreur", "panne", "blocage", "bloqué", "bloquant", "retard", "en retard",
      "risque", "danger", "attention", "vigilance", "alerte", "compliqué", "difficile", "impossible",
      "manque", "insuffisant", "dépassement", "trop cher", "hors budget", "conflit", "désaccord", "attente",
      "en attente", "dépendance", "inquiet", "inquiétude", "point noir", "obstacle", "limite", "warn"
    ]
  },
  en: {
    actions: [
      "must", "should", "will", "need to", "needs to", "to-do", "todo", "action", "task", "mission",
      "in charge of", "responsible for", "will do", "remember to", "don't forget", "send", "prepare",
      "draft", "call", "contact", "follow up", "check", "test", "fix", "correct", "buy", "order",
      "plan", "organize", "create", "update", "modify", "redo", "finish", "deliver", "deploy",
      "present", "train", "hire", "pay", "invoice", "quote", "urgent", "priority", "deadline", "before", "asap"
    ],
    decisions: [
      "decided", "decision", "validated", "validation", "agreed", "approved", "selected", "chosen",
      "adopted", "confirmed", "settled", "concluded", "accepted", "signed", "official", "we go with",
      "we keep", "we change", "abandoned", "canceled", "postponed", "rejected", "budget approved", "green light"
    ],
    risks: [
      "problem", "issue", "bug", "error", "failure", "blocker", "blocked", "delay", "late", "risk",
      "danger", "warning", "alert", "complicated", "difficult", "impossible", "missing", "insufficient",
      "over budget", "expensive", "conflict", "disagreement", "pending", "dependency", "worried", "obstacle"
    ]
  }
};

const DATE_REGEX = /\b((?:avant\s+(?:le\s+)?|pour\s+(?:le\s+)?|d'ici\s+|before\s+(?:next\s+)?|by\s+(?:next\s+)?)?(?:(?:lundi|mardi|mercredi|jeudi|vendredi|samedi|dimanche|monday|tuesday|wednesday|thursday|friday|saturday|sunday)(?:\s+prochain|\s+dernier|\s+en\s+huit)?|demain|aujourd'hui|ce soir|cet après-midi|la semaine prochaine|semaine prochaine|le mois prochain|mois prochain|fin de semaine|fin du mois|la fin du mois|tomorrow|today|tonight|next week|end of week|end of month|\d{1,2}\/\d{1,2}(?:\/\d{2,4})?|\d{1,2}\s+(?:janvier|février|mars|avril|mai|juin|juillet|août|septembre|octobre|novembre|décembre))|q1|q2|q3|q4|t1|t2|t3|t4|s\d{1,2}|asap|urgent)\b/i;

const BUDGET_REGEX = /\b(\d+(?:[\s.,]\d+)?\s*(?:k€|m€|€|\$|£|chf|k\$|k\b|euros?|dollars?|k\s*euros?|millions?))(?!\w)/i;

const INFINITIVE_ACTION_REGEX = /^(envoyer|préparer|rédiger|appeler|contacter|relancer|vérifier|tester|corriger|fixer|acheter|commander|planifier|organiser|créer|mettre à jour|modifier|refaire|terminer|finir|livrer|déployer|présenter|former|recruter|payer|facturer|valider|chiffrer|étudier|analyser|transmettre|partager|boucler|caler|voir avec|faire|send|prepare|draft|call|contact|follow up|check|test|fix|buy|order|plan|create|update|deliver|deploy|schedule|review)\b/i;

const NEGATED_RISK_REGEX = /\b(pas de|aucun|aucune|sans|plus de|zéro|no|without|zero)\s+(?:gros\s+|petit\s+|nouveau\s+)?(problème|souci|bug|erreur|panne|blocage|retard|risque|danger|alerte|conflit|problem|issue|bug|error|blocker|delay|risk)\b/i;

export function cleanAndFormatSentence(str, lang) {
  let cleaned = str.trim();
  cleaned = cleaned.replace(/^(?:[-\*•\>+]+|\[\s*[xX]?\s*\]|\d+[.\)-])\s*/, '');
  cleaned = cleaned.replace(/^(?:todo|to-do|action|tâche|décision|decision|risque|risk|alerte|point|note)\s*[:\-–>]\s*/i, '');

  if (lang === 'fr') {
    Object.keys(ABBREVIATIONS).forEach(abbr => {
      const regex = new RegExp(abbr, 'gi');
      cleaned = cleaned.replace(regex, ABBREVIATIONS[abbr]);
    });
    cleaned = cleaned.replace(/\bil\s+il\s+faut\b/gi, 'il faut');
    cleaned = cleaned.replace(/^(et aussi|et puis|sinon|du coup|alors|bon|bah|ben|ensuite|de plus|par ailleurs|aussi|et|mais)\s+/i, '');
  } else {
    cleaned = cleaned.replace(/^(and also|also|then|so|anyway|furthermore|plus|but)\s+/i, '');
  }

  if (cleaned.length > 0) {
    cleaned = cleaned.charAt(0).toUpperCase() + cleaned.slice(1);
  }

  if (cleaned.length > 0 && !/[.\!?]$/.test(cleaned)) {
    cleaned += '.';
  }

  return cleaned;
}

export function polishCorporateExpression(sentence, category, assignee, lang) {
  let s = sentence.trim();

  if (lang === 'fr') {
    s = s.replace(/\bde la boîte\b/gi, "de l'entreprise");
    s = s.replace(/\bc'est important on a parlé du\b/gi, "— Point sur le");
    s = s.replace(/\bon a parlé de la\b/gi, "Point sur la");
    s = s.replace(/\bon a parlé du\b/gi, "Point sur le");
    s = s.replace(/\s*\(@[A-Za-zÀ-ÿ]+\)/g, '');

    if (category === 'actions') {
      const ilFautMatch = s.match(/^(?:Il\s+)?(?:il\s+)?faut que\s+([A-ZÀ-Ÿa-zà-ÿ]+)\s+(?:elle\s+|il\s+)?([a-zà-ÿ]+)\s+(.+)/i);
      if (ilFautMatch) {
        const rawName = ilFautMatch[1];
        const name = rawName.charAt(0).toUpperCase() + rawName.slice(1);
        const rawVerb = ilFautMatch[2].toLowerCase();
        const rest = ilFautMatch[3];
        const inf = VERB_TO_INFINITIVE[rawVerb] || (rawVerb.charAt(0).toUpperCase() + rawVerb.slice(1));
        s = `${name} : ${inf} ${rest}`;
      } else {
        // Gère "Charlotte doit refaire..." ET "Charlotte elle doit refaire..."
        const doitMatch = s.match(/^([A-ZÀ-Ÿa-zà-ÿ]+)\s*(?:->|→|:|\s+(?:elle\s+|il\s+)?(?:doit|devra|va))\s*([a-zà-ÿ]+)\s+(.+)/i);
        if (doitMatch) {
          const rawName = doitMatch[1];
          const name = rawName.charAt(0).toUpperCase() + rawName.slice(1);
          const rawVerb = doitMatch[2].toLowerCase();
          const rest = doitMatch[3];
          const inf = VERB_TO_INFINITIVE[rawVerb] || (rawVerb.charAt(0).toUpperCase() + rawVerb.slice(1));
          s = `${name} : ${inf} ${rest}`;
        } else if (assignee && !s.toLowerCase().startsWith(assignee.toLowerCase())) {
          s = `${assignee} : ${s.charAt(0).toUpperCase() + s.slice(1)}`;
        }
      }
    } else if (category === 'decisions') {
      s = s.replace(/^(?:On a validé|Nous avons validé|Validé)\s+(?:le\s+|la\s+|l'\s*)?/i, 'Validation : ');
      s = s.replace(/^(?:On a décidé de|On a décidé|Décidé de|Décidé)\s*/i, 'Décision actée : ');
      s = s.replace(/^(?:Ok pour|Okay pour|Accord pour|Go pour)\s+(?:le\s+|la\s+)?/i, 'Accord validé : ');
    } else if (category === 'risks') {
      s = s.replace(/^(?:Attention\s*,?\s*)?(?:on a un|il y a un|nous avons un)\s+/i, 'Point de vigilance : ');
      s = s.replace(/^Attention\s*[:-]?\s*/i, 'Point de vigilance : ');
      s = s.replace(/^Problème\s+sur\s+/i, 'Alerte — Problème sur ');
    } else if (category === 'summary') {
      s = s.replace(/^Pas de problème sur\s+/i, 'RAS (Conforme) : ');
    }
  } else {
    s = s.replace(/\s*\(@[A-Za-zÀ-ÿ]+\)/g, '');
    if (category === 'actions') {
      const enMatch = s.match(/^([A-ZÀ-Ÿa-zà-ÿ]+)\s*(?:->|→|:|\s+(?:she\s+|he\s+)?(?:needs to|has to|must|will|should))\s*([a-z]+)\s+(.+)/i);
      if (enMatch) {
        const name = enMatch[1].charAt(0).toUpperCase() + enMatch[1].slice(1);
        const verb = enMatch[2].charAt(0).toUpperCase() + enMatch[2].slice(1);
        s = `${name}: ${verb} ${enMatch[3]}`;
      }
    } else if (category === 'decisions') {
      s = s.replace(/^(?:We approved|Approved)\s+/i, 'Approved: ');
      s = s.replace(/^(?:We agreed on|Agreed on)\s+/i, 'Agreed: ');
    } else if (category === 'risks') {
      s = s.replace(/^Warning\s*[:-]?\s*/i, 'Risk Alert: ');
    } else if (category === 'summary') {
      s = s.replace(/^No issue on\s+/i, 'On track (No issue): ');
    }
  }

  s = s.replace(/:\s+([a-zà-ÿ])/, (match, p1) => `: ${p1.toUpperCase()}`);
  if (s.length > 0 && !/[.\!?]$/.test(s)) s += '.';
  return s;
}

export function extractMetadata(rawSegment, formattedSentence, participants = '') {
  let assignee = '';
  let deadline = '';
  let budget = '';

  const dateMatch = formattedSentence.match(DATE_REGEX);
  if (dateMatch) {
    deadline = dateMatch[0].trim();
  }

  const budgetMatch = formattedSentence.match(BUDGET_REGEX);
  if (budgetMatch) {
    budget = budgetMatch[0].trim();
  }

  const knownParticipants = participants
    .split(/[,;/\n]+/)
    .map(p => p.replace(/\([^)]*\)/g, '').trim())
    .filter(p => p.length >= 2);

  const withoutRecipient = formattedSentence.replace(/(?:envoyer|transmettre|parler|écrire|répondre|demander|send|talk|write)\s+(?:à|au|to)\s+[A-ZÀ-Ÿa-zà-ÿ]+/gi, '');

  for (const part of knownParticipants) {
    const partRegex = new RegExp(`\\b${part.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}\\b`, 'i');
    if (partRegex.test(withoutRecipient)) {
      assignee = part.charAt(0).toUpperCase() + part.slice(1);
      break;
    }
  }

  const telegraphMatch = rawSegment.trim().match(/^([A-ZÀ-Ÿa-zà-ÿ]{3,15})\s*(?::|->|→|-\s+)\s*(.+)/);
  const tagMatch = rawSegment.match(/(?:@|\(\s*resp\s*:?\s*|\(\s*)([A-ZÀ-Ÿa-zà-ÿ]+)\b/);
  const activeSubjectMatch = formattedSentence.match(/(?:il faut que|faut que|que)\s+([A-ZÀ-Ÿ][a-zà-ÿ]+)\b|\b([A-ZÀ-Ÿ][a-zà-ÿ]+)\s+(?:elle\s+|il\s+)?(?:doit|devra|va|s'occupe|est chargé|prend en charge|gère|achète|refait|prépare|relance|envoie|appelle|vérifie|contacte|needs to|must|will|has to|is responsible)/i);
  const passiveMatch = formattedSentence.match(/(?:confié à|assigné à|charge à|géré par|fait par|suivi par|assigned to|handled by|by)\s+([A-ZÀ-Ÿ][a-zà-ÿ]+)\b/i);

  const stopWords = [
    'Attention', 'Réunion', 'Budget', 'Meeting', 'Warning', 'Approved', 'Il', 'Elle', 'On', 'Nous', 'Vous',
    'Ils', 'Elles', 'Cela', 'Ceci', 'Tout', 'Tous', 'Point', 'Projet', 'Client', 'Serveur', 'Site', 'Contrat',
    'Lundi', 'Mardi', 'Mercredi', 'Jeudi', 'Vendredi', 'Samedi', 'Dimanche', 'Demain', 'Action', 'Décision',
    'Risque', 'Synthèse', 'Todo', 'Urgent', 'Important', 'Validation', 'Accord', 'Problème', 'Retard', 'Suite'
  ];

  if (!assignee) {
    if (telegraphMatch && !stopWords.includes(telegraphMatch[1].charAt(0).toUpperCase() + telegraphMatch[1].slice(1).toLowerCase())) {
      const candidate = telegraphMatch[1];
      assignee = candidate.charAt(0).toUpperCase() + candidate.slice(1).toLowerCase();
    } else if (tagMatch && !stopWords.includes(tagMatch[1])) {
      assignee = tagMatch[1].charAt(0).toUpperCase() + tagMatch[1].slice(1);
    } else if (activeSubjectMatch) {
      const candidate = activeSubjectMatch[1] || activeSubjectMatch[2];
      const normalized = candidate.charAt(0).toUpperCase() + candidate.slice(1);
      if (!stopWords.includes(normalized)) assignee = normalized;
    } else if (passiveMatch) {
      const candidate = passiveMatch[1];
      if (!stopWords.includes(candidate)) assignee = candidate;
    } else {
      const words = withoutRecipient.split(/\s+/);
      for (let i = 1; i < words.length; i++) {
        const w = words[i].replace(/[^a-zA-ZÀ-ÿ]/g, '');
        if (w.length > 2 && w[0] === w[0].toUpperCase() && w[0] !== w[0].toLowerCase() && !stopWords.includes(w)) {
          assignee = w;
          break;
        }
      }
    }
  }

  return { assignee, deadline, budget };
}

/**
 * Transforme des notes brutes en points classés (actions, décisions, risques, synthèse).
 * @returns {{ items: object[], meetingDate: string|null } | { error: 'empty'|'tooShort' }}
 */
export function parseNotes(text, { lang = 'fr', participants = '' } = {}) {
  const currentText = text || '';
  if (!currentText.trim()) {
    return { error: 'empty' };
  }

  // Détection automatique d'une date de réunion citée dans les notes (ex: "réunion du 12")
  const meetingDateInNotes = currentText.match(/\b(?:réunion|reu|point|comité|meeting)\s+(?:du\s+|of\s+|on\s+(?:the\s+)?)(\d{1,2}(?:er|th|st|nd|rd)?(?:\s+(?:janvier|février|mars|avril|mai|juin|juillet|août|septembre|octobre|novembre|décembre|january|february|march|april|may|june|july|august|september|october|november|december)|\/\d{1,2}(?:\/\d{2,4})?)?)(?![\wà-ÿ])/i);

  let protectedText = currentText
    .replace(/(\d)\.(\d)/g, '$1{{DOT}}$2')
    .replace(/\b(M|Mr|Mme|Dr|St)\.\s/gi, '$1{{DOT}} ');

  // Prise en compte de "Charlotte elle doit..." lors du découpage de phrases
  let preProcessed = protectedText
    .replace(/\s+(et aussi|sinon|par ailleurs|de plus|en revanche|and also|furthermore)\s+/gi, '. ')
    .replace(/,?\s+(mais il faut|mais faut|et il faut|mais attention|attention|cependant|toutefois|but we must|however)\s+/gi, '. $1 ')
    .replace(/,\s+(?:mais\s+|et\s+)?(?=[A-ZÀ-Ÿa-zà-ÿ]+\s*(?:->|→|:|\s+(?:elle\s+|il\s+)?(?:doit|va|s'occupe|needs|must|will|has to)))/g, '. ');

  const rawSegments = preProcessed
    .split(/[.\n;!\?]+/)
    .map(s => s.replace(/\{\{DOT\}\}/g, '.').trim())
    .filter(s => s.length > 3);

  if (rawSegments.length === 0) {
    return { error: 'tooShort' };
  }

  const activeKeywords = KEYWORDS[lang];

  const parsedItems = rawSegments.map((segment, index) => {
    const lower = segment.toLowerCase();
    const isAlreadyDone = /^\[\s*[xX]\s*\]/.test(segment.trim());

    const formattedText = cleanAndFormatSentence(segment, lang);
    const meta = extractMetadata(segment, formattedText, participants);

    let scoreAction = 0;
    let scoreDecision = 0;
    let scoreRisk = 0;

    if (/^(?:todo|to-do|action|tâche|à faire|\[\s*[xX]?\s*\])/i.test(segment.trim())) scoreAction += 6;
    if (/^(?:décision|decision|validé|acté|accord|ok\s*:)/i.test(segment.trim())) scoreDecision += 6;
    if (/^(?:risque|risk|alerte|warning|blocage|problème|pb\s*:)/i.test(segment.trim())) scoreRisk += 6;

    const cleanStart = formattedText.replace(/^[A-ZÀ-Ÿ][a-zà-ÿ]+\s*(?::|->|→|-)\s*/, '');
    if (INFINITIVE_ACTION_REGEX.test(cleanStart)) scoreAction += 4;

    if (/^[A-ZÀ-Ÿa-zà-ÿ]+\s*(?:->|→|:)\s*/.test(segment.trim())) scoreAction += 3;

    activeKeywords.actions.forEach(kw => { if (lower.includes(kw)) scoreAction += 2; });
    activeKeywords.decisions.forEach(kw => { if (lower.includes(kw)) scoreDecision += 2; });
    activeKeywords.risks.forEach(kw => { if (lower.includes(kw)) scoreRisk += 2; });

    if (NEGATED_RISK_REGEX.test(lower)) scoreRisk = 0;

    if (meta.deadline && scoreDecision === 0) scoreAction += 2;
    if (meta.assignee && scoreDecision === 0 && scoreRisk === 0) scoreAction += 2;
    if (meta.budget && scoreAction === 0 && scoreRisk === 0) scoreDecision += 2;

    const maxScore = Math.max(scoreAction, scoreDecision, scoreRisk);
    let category = 'summary';

    if (maxScore > 0) {
      if (scoreAction >= scoreDecision && scoreAction >= scoreRisk) category = 'actions';
      else if (scoreDecision >= scoreAction && scoreDecision >= scoreRisk) category = 'decisions';
      else category = 'risks';
    }

    const polishedText = polishCorporateExpression(formattedText, category, meta.assignee, lang);

    return {
      id: `item-${Date.now()}-${index}`,
      text: polishedText,
      category,
      assignee: category === 'decisions' || category === 'summary' ? '' : (meta.assignee || ''),
      deadline: category === 'summary' ? '' : (meta.deadline || ''),
      budget: meta.budget || '',
      done: isAlreadyDone,
      isBold: false,
      isUnderline: false
    };
  });

  return { items: parsedItems, meetingDate: meetingDateInNotes ? meetingDateInNotes[1] : null };
}
