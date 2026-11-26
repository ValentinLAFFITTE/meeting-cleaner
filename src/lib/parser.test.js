// Tests du moteur de structuration — lancer avec `npm test` (node:test, sans dépendance)
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { parseNotes } from './parser.js';
import { TRANSLATIONS } from '../i18n.js';

const byCat = (items, cat) => items.filter(i => i.category === cat).map(i => i.text);

test('exemple FR : actions, décision, risque et synthèse', () => {
  const fr = TRANSLATIONS.fr;
  const { items, meetingDate } = parseNotes(fr.testText, { lang: 'fr', participants: fr.testParticipants });
  assert.equal(meetingDate, '12');
  assert.deepEqual(byCat(items, 'actions'), [
    'Thomas : Envoyer le devis final à Marc avant jeudi.',
    'Stéphane : Acheter les tables pour le bureau avant vendredi prochain.',
    'Charlotte : Refaire le contrat du client.',
    'Julie : Relancer la comptabilité.'
  ]);
  assert.deepEqual(byCat(items, 'decisions'), ['Validation : Budget Q3 à 15000€ pour le nouveau logiciel.']);
  assert.deepEqual(byCat(items, 'risks'), ["Point de vigilance : Gros retard sur la production du site web à cause d'un bug serveur."]);
  assert.equal(byCat(items, 'summary').length, 2);
  const devis = items.find(i => i.text.startsWith('Thomas'));
  assert.equal(devis.assignee, 'Thomas');
  assert.equal(devis.deadline, 'avant jeudi');
  assert.ok(items.find(i => i.text.startsWith('Julie')).done, '[x] doit être coché');
});

test('budget détecté et risque nié classé en synthèse', () => {
  const { items } = parseNotes('ok pour budget 12k€. pas de problème sur la migration', { lang: 'fr' });
  assert.equal(items[0].category, 'decisions');
  assert.equal(items[0].budget, '12k€');
  assert.equal(items[1].category, 'summary');
});

test('erreurs de saisie', () => {
  assert.deepEqual(parseNotes('   ', { lang: 'fr' }), { error: 'empty' });
  assert.deepEqual(parseNotes('ok.', { lang: 'fr' }), { error: 'tooShort' });
});

test('exemple EN', () => {
  const en = TRANSLATIONS.en;
  const { items } = parseNotes(en.testText, { lang: 'en', participants: en.testParticipants });
  assert.ok(byCat(items, 'actions').length >= 2);
  assert.ok(byCat(items, 'risks').length >= 1);
});

test('date de réunion dans les notes', () => {
  assert.equal(parseNotes('réunion du 3 mars : Marc doit envoyer le devis', { lang: 'fr' }).meetingDate, '3 mars');
  assert.equal(parseNotes('réunion du 14/11 : Marc doit envoyer le devis', { lang: 'fr' }).meetingDate, '14/11');
});
