import { test } from 'node:test';
import assert from 'node:assert/strict';
import { parseNotes } from './parser.js';
import { generateMarkdown, buildWordHtml, buildEmail } from './exporters.js';
import { TRANSLATIONS } from '../i18n.js';

const ctxFor = (lang) => {
  const t = TRANSLATIONS[lang];
  const { items } = parseNotes(t.testText, { lang, participants: t.testParticipants });
  return { items, meetingTitle: 'Titre <script>', participants: t.testParticipants, absents: t.testAbsents, secondsElapsed: 125, lang, t };
};

test('Markdown : sections, cases à cocher et libellés traduits', () => {
  const md = generateMarkdown(ctxFor('fr'));
  assert.match(md, /## PLAN D'ACTION/);
  assert.match(md, /- \[x\] .*Julie/);
  assert.match(md, /Échéance: avant jeudi/);
  const mdEn = generateMarkdown(ctxFor('en'));
  assert.doesNotMatch(mdEn, /Échéance/);
});

test('Word et e-mail : le titre est échappé (pas d’injection HTML)', () => {
  const ctx = ctxFor('fr');
  const doc = buildWordHtml(ctx);
  const { html, plain } = buildEmail(ctx);
  for (const out of [doc, html]) {
    assert.ok(out.includes('Titre &lt;script&gt;'));
    assert.ok(!out.includes('<script>'));
  }
  assert.match(plain, /02:05/);
});
