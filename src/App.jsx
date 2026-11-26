import { useState, useEffect, useRef } from 'react';
import { THEME } from './theme.js';
import { TRANSLATIONS } from './i18n.js';
import { parseNotes } from './lib/parser.js';
import { formatTimer, dateLabel, generateMarkdown as buildMarkdown, buildWordHtml, buildEmail, downloadFile } from './lib/exporters.js';
import AutoResizeTextarea from './components/AutoResizeTextarea.jsx';
import LegalPage from './components/LegalPage.jsx';
import PrintView from './components/PrintView.jsx';
import { BeforeAfter, GuideAndFaq } from './components/InfoSections.jsx';
import AdSlot from './components/AdSlot.jsx';
import SiteFooter from './components/SiteFooter.jsx';

const LEGAL_PATHS = ['/privacy', '/mentions-legales'];

export default function App() {
  const [lang, setLang] = useState('fr');
  const t = TRANSLATIONS[lang];
  const recognitionRef = useRef(null);
  const notesInputRef = useRef(null);

  const [currentPath, setCurrentPath] = useState(window.location.pathname);

  useEffect(() => {
    const handlePopState = () => setCurrentPath(window.location.pathname);
    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, []);

  const navigateTo = (path, e) => {
    if (e) e.preventDefault();
    window.history.pushState({}, '', path);
    setCurrentPath(path);
    window.scrollTo(0, 0);
  };

  const [activeSessionId, setActiveSessionId] = useState(() => localStorage.getItem('meeting_activeSessionId') || `session-${Date.now()}`);
  const [meetingTitle, setMeetingTitle] = useState(() => localStorage.getItem('meeting_title') || 'Compte rendu de réunion');
  const [participants, setParticipants] = useState(() => localStorage.getItem('meeting_participants') || '');
  const [absents, setAbsents] = useState(() => localStorage.getItem('meeting_absents') || '');

  const [rawText, setRawText] = useState(() => {
    const saved = localStorage.getItem('meeting_rawText') || '';
    return saved.replace(/\*\*(.+?)\*\*/g, '$1').replace(/__(.+?)__/g, '$1').replace(/~~(.+?)~~/g, '$1');
  });

  const [items, setItems] = useState(() => {
    try {
      const saved = localStorage.getItem('meeting_items');
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });
  const [hasProcessed, setHasProcessed] = useState(() => items.length > 0);
  const [copyFeedback, setCopyFeedback] = useState('');
  const [inputError, setInputError] = useState('');

  // Tiroir repliable pour Sessions & Participants (laisse la zone de notes tout en haut)
  const [showContextPanel, setShowContextPanel] = useState(false);

  // Suivi du menu "•••" ouvert et des lignes affichant les champs de détails vides
  const [openMenuId, setOpenMenuId] = useState(null);
  const [expandedMetaIds, setExpandedMetaIds] = useState({});

  const [savedSessions, setSavedSessions] = useState(() => {
    try {
      const saved = localStorage.getItem('meeting_savedSessions');
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  const [secondsElapsed, setSecondsElapsed] = useState(0);
  const [isTimerRunning, setIsTimerRunning] = useState(false);
  const [isListening, setIsListening] = useState(false);

  useEffect(() => {
    let interval = null;
    if (isTimerRunning) {
      interval = setInterval(() => {
        setSecondsElapsed(prev => prev + 1);
      }, 1000);
    } else {
      clearInterval(interval);
    }
    return () => clearInterval(interval);
  }, [isTimerRunning]);

  useEffect(() => {
    localStorage.setItem('meeting_activeSessionId', activeSessionId);
    localStorage.setItem('meeting_rawText', rawText);
    localStorage.setItem('meeting_title', meetingTitle);
    localStorage.setItem('meeting_participants', participants);
    localStorage.setItem('meeting_absents', absents);
    localStorage.setItem('meeting_items', JSON.stringify(items));
  }, [activeSessionId, rawText, meetingTitle, participants, absents, items]);

  useEffect(() => {
    localStorage.setItem('meeting_savedSessions', JSON.stringify(savedSessions));
  }, [savedSessions]);

  // Accessibilité : la langue déclarée du document suit la langue de l'interface (RGAA 8.3)
  useEffect(() => {
    document.documentElement.lang = lang;
  }, [lang]);

  // AdSense : un seul push par emplacement affiché (évite l'erreur "already have ads" en StrictMode).
  // Le dépôt de cookies publicitaires reste conditionné au choix fait dans le bandeau CMP Google.
  const adRef = useRef(null);
  const isLegalPage = LEGAL_PATHS.includes(currentPath);
  useEffect(() => {
    if (isLegalPage) return;
    const ins = adRef.current;
    if (!ins || ins.dataset.adPushed) return;
    ins.dataset.adPushed = '1';
    try {
      (window.adsbygoogle = window.adsbygoogle || []).push({});
    } catch (e) {
      console.error(e);
    }
  }, [isLegalPage]);

  // Réouvre le bandeau de consentement Google (retrait du consentement aussi simple que son recueil — CNIL)
  const openCookieSettings = () => {
    const fc = window.googlefc;
    if (fc && typeof fc.showRevocationMessage === 'function') {
      fc.showRevocationMessage();
    } else if (fc && Array.isArray(fc.callbackQueue)) {
      fc.callbackQueue.push(() => fc.showRevocationMessage && fc.showRevocationMessage());
      showFeedback(t.cookiesUnavailable);
    } else {
      showFeedback(t.cookiesUnavailable);
    }
  };

  const showFeedback = (msg) => {
    setCopyFeedback(msg);
    setTimeout(() => setCopyFeedback(''), 4000);
  };

  const saveCurrentSessionToHistory = (customItems = items, customTitle = meetingTitle) => {
    const sessionObj = {
      id: activeSessionId,
      title: customTitle.trim() || 'Réunion sans titre',
      date: new Date().toLocaleDateString(lang === 'fr' ? 'fr-FR' : 'en-US', { day: '2-digit', month: '2-digit' }),
      participants,
      absents,
      rawText,
      items: customItems,
      duration: secondsElapsed
    };

    setSavedSessions(prev => {
      const exists = prev.some(s => s.id === activeSessionId);
      if (exists) {
        return prev.map(s => s.id === activeSessionId ? sessionObj : s);
      }
      return [sessionObj, ...prev].slice(0, 8);
    });
    showFeedback(t.savedFeedback);
  };

  const loadSessionFromHistory = (session) => {
    setActiveSessionId(session.id);
    setMeetingTitle(session.title);
    setParticipants(session.participants || '');
    setAbsents(session.absents || '');
    setRawText(session.rawText || '');
    setItems(session.items || []);
    setHasProcessed((session.items || []).length > 0);
    setSecondsElapsed(session.duration || 0);
    setIsTimerRunning(false);
    setInputError('');
  };

  const startNewMeetingSession = () => {
    const newId = `session-${Date.now()}`;
    setActiveSessionId(newId);
    setMeetingTitle(lang === 'fr' ? `Compte rendu de réunion` : `Meeting Minutes`);
    setParticipants('');
    setAbsents('');
    setRawText('');
    setItems([]);
    setHasProcessed(false);
    setSecondsElapsed(0);
    setIsTimerRunning(false);
    setInputError('');
  };

  const deleteSessionFromHistory = (idToDelete, e) => {
    e.stopPropagation();
    setSavedSessions(prev => prev.filter(s => s.id !== idToDelete));
  };

  const handleDeleteAllLocalData = () => {
    if (!window.confirm(t.deleteAllConfirm)) return;
    localStorage.removeItem('meeting_activeSessionId');
    localStorage.removeItem('meeting_rawText');
    localStorage.removeItem('meeting_rawHtml');
    localStorage.removeItem('meeting_title');
    localStorage.removeItem('meeting_participants');
    localStorage.removeItem('meeting_absents');
    localStorage.removeItem('meeting_items');
    localStorage.removeItem('meeting_savedSessions');
    localStorage.removeItem('meeting_dictationInfoAck');
    setSavedSessions([]);
    setParticipants('');
    setAbsents('');
    setRawText('');
    setItems([]);
    setHasProcessed(false);
    setSecondsElapsed(0);
    setIsTimerRunning(false);
    setInputError('');
    setMeetingTitle('Compte rendu de réunion');
    showFeedback(t.deletedDataFeedback);
  };

  // RGPD (art. 13) : l'utilisateur est informé AVANT l'activation du micro que l'audio
  // peut être traité par l'éditeur de son navigateur. Confirmation mémorisée localement.
  const [showDictationInfo, setShowDictationInfo] = useState(false);

  const toggleVoiceDictation = () => {
    if (isListening) {
      if (recognitionRef.current) recognitionRef.current.stop();
      setIsListening(false);
      return;
    }
    if (localStorage.getItem('meeting_dictationInfoAck') !== '1') {
      setShowDictationInfo(true);
      return;
    }
    startDictation();
  };

  const acceptDictationInfo = () => {
    localStorage.setItem('meeting_dictationInfoAck', '1');
    setShowDictationInfo(false);
    startDictation();
  };

  const startDictation = () => {

    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRecognition) {
      showFeedback(t.dictateUnsupported);
      return;
    }

    const recognition = new SpeechRecognition();
    recognition.lang = lang === 'fr' ? 'fr-FR' : 'en-US';
    recognition.continuous = true;
    recognition.interimResults = false;

    recognition.onresult = (event) => {
      let transcript = '';
      for (let i = event.resultIndex; i < event.results.length; i++) {
        if (event.results[i].isFinal) {
          transcript += event.results[i][0].transcript.trim() + '. ';
        }
      }
      if (transcript) {
        setInputError('');
        setRawText(prev => {
          const spacer = prev && !prev.endsWith(' ') && !prev.endsWith('\n') ? ' ' : '';
          return prev + spacer + transcript;
        });
      }
    };

    recognition.onerror = () => setIsListening(false);
    recognition.onend = () => setIsListening(false);

    recognitionRef.current = recognition;
    recognition.start();
    setIsListening(true);
  };

  const insertMarkerInTextarea = (snippet) => {
    if (inputError) setInputError('');
    const el = notesInputRef.current;
    if (!el) {
      setRawText(prev => prev + snippet);
      return;
    }
    const start = el.selectionStart || 0;
    const end = el.selectionEnd || 0;
    const updated = rawText.slice(0, start) + snippet + rawText.slice(end);
    setRawText(updated);
    setTimeout(() => {
      el.focus();
      const cursor = start + snippet.length;
      el.setSelectionRange(cursor, cursor);
    }, 10);
  };

  const loadSampleInEditor = () => {
    setInputError('');
    setParticipants(t.testParticipants);
    setAbsents(t.testAbsents);
    setRawText(t.testText);
  };

  const clearAllEditor = () => {
    if (rawText.trim() && !window.confirm(t.clearConfirm)) return;
    setRawText('');
    setItems([]);
    setHasProcessed(false);
    setInputError('');
  };

  const handleProcess = () => {
    const result = parseNotes(rawText, { lang, participants });
    if (result.error) {
      setInputError(result.error);
      if (notesInputRef.current) notesInputRef.current.focus();
      return;
    }
    setInputError('');

    // Titre automatique si une date de réunion est citée dans les notes (ex: "réunion du 12")
    let detectedTitle = meetingTitle;
    if (result.meetingDate) {
      detectedTitle = lang === 'fr'
        ? `Compte rendu — Réunion du ${result.meetingDate}`
        : `Meeting Minutes — ${result.meetingDate}`;
      setMeetingTitle(detectedTitle);
    }

    setItems(result.items);
    setHasProcessed(true);
    saveCurrentSessionToHistory(result.items, detectedTitle);
  };

  const updateItem = (id, field, value) => {
    setItems(prev => prev.map(item => item.id === id ? { ...item, [field]: value } : item));
  };

  const moveItem = (id, direction) => {
    setItems(prev => {
      const idx = prev.findIndex(i => i.id === id);
      if (idx === -1) return prev;
      const targetCat = prev[idx].category;
      const sameCatIndices = prev
        .map((item, index) => (item.category === targetCat ? index : -1))
        .filter(index => index !== -1);
      const posInCat = sameCatIndices.indexOf(idx);
      const swapPos = posInCat + direction;
      if (swapPos < 0 || swapPos >= sameCatIndices.length) return prev;
      const swapIdx = sameCatIndices[swapPos];
      const copy = [...prev];
      const temp = copy[idx];
      copy[idx] = copy[swapIdx];
      copy[swapIdx] = temp;
      return copy;
    });
  };

  const deleteItem = (id) => {
    setItems(prev => prev.filter(item => item.id !== id));
  };

  const addItem = (category) => {
    const newId = `item-${Date.now()}-${Math.random()}`;
    const newItem = {
      id: newId,
      text: lang === 'fr' ? 'Nouveau point à compléter...' : 'New point to complete...',
      category,
      assignee: '',
      deadline: '',
      budget: '',
      done: false,
      isBold: false,
      isUnderline: false
    };
    setItems(prev => [...prev, newItem]);
  };

  const getDateLabel = (category) => dateLabel(category, lang);
  const exportCtx = () => ({ items, meetingTitle, participants, absents, secondsElapsed, lang, t });
  const generateMarkdown = () => buildMarkdown(exportCtx());
  const fileDate = () => new Date().toISOString().slice(0, 10);

  const downloadDocx = () => {
    downloadFile(['\ufeff', buildWordHtml(exportCtx())], `meetclean-cr-${fileDate()}.doc`, 'application/msword;charset=utf-8');
    showFeedback(lang === 'fr' ? "Fichier Word (.doc) téléchargé" : "Word (.doc) file downloaded");
  };

  const downloadMarkdown = () => {
    downloadFile([generateMarkdown()], `meetclean-cr-${fileDate()}.md`, 'text/markdown;charset=utf-8;');
  };

  const copyEmailReady = async () => {
    const { html, plain } = buildEmail(exportCtx());
    try {
      if (window.ClipboardItem) {
        await navigator.clipboard.write([
          new window.ClipboardItem({
            'text/html': new Blob([html], { type: 'text/html' }),
            'text/plain': new Blob([plain], { type: 'text/plain' })
          })
        ]);
      } else {
        await navigator.clipboard.writeText(plain);
      }
    } catch {
      await navigator.clipboard.writeText(plain);
    }
    showFeedback(lang === 'fr' ? "Format E-mail copié" : "Email format copied");
  };

  const copyToClipboard = () => {
    navigator.clipboard.writeText(generateMarkdown());
    showFeedback(lang === 'fr' ? "Copié en Markdown" : "Markdown copied");
  };

  // PAGE MENTIONS LÉGALES / CONFIDENTIALITÉ / COOKIES
  if (isLegalPage) {
    return (
      <>
        <LegalPage
          onBack={(e) => navigateTo('/', e)}
          onDeleteData={handleDeleteAllLocalData}
          onManageCookies={openCookieSettings}
          deleteLabel={t.deleteAllDataBtn}
        />
        {copyFeedback && (
          <div role="status" style={{ position: 'fixed', bottom: '20px', left: '50%', transform: 'translateX(-50%)', background: THEME.ink, color: THEME.surface, padding: '10px 16px', fontSize: '0.85rem', fontWeight: 700, maxWidth: '90vw', zIndex: 50 }}>
            {copyFeedback}
          </div>
        )}
      </>
    );
  }

  const toolBtnStyle = {
    background: THEME.surface,
    color: THEME.ink,
    border: `1.5px solid ${THEME.border}`,
    padding: '4px 10px',
    fontSize: '0.75rem',
    fontWeight: '700',
    cursor: 'pointer',
    fontFamily: 'inherit',
    lineHeight: '1.2'
  };

  return (
    <div style={{ 
      minHeight: '100vh', 
      backgroundColor: THEME.bg, 
      color: THEME.ink, 
      fontFamily: "'Inter Variable', system-ui, sans-serif",
      display: 'flex',
      flexDirection: 'column',
      justifyContent: 'space-between'
    }}>
      
      {/* Barre supérieure sobre type studio d'édition + CHRONOMÈTRE RELIÉ AU DOCUMENT */}
      <nav style={{ borderBottom: `2px solid ${THEME.border}`, backgroundColor: THEME.surface, padding: '12px 20px' }} className="no-print">
        <div style={{ maxWidth: '1100px', margin: '0 auto', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '12px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px', flexWrap: 'wrap' }}>
            <span style={{ backgroundColor: THEME.ink, color: THEME.surface, fontWeight: '800', padding: '4px 10px', fontSize: '0.95rem', letterSpacing: '0.04em' }}>
              MEETCLEAN
            </span>
            <span style={{ fontSize: '0.74rem', fontWeight: '700', color: THEME.inkMuted, letterSpacing: '0.04em' }}>
              {t.badge}
            </span>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '14px', flexWrap: 'wrap' }}>
            <div style={{ display: 'flex', alignItems: 'center', border: `1.5px solid ${THEME.border}`, backgroundColor: THEME.bg, padding: '3px 8px', gap: '8px' }}>
              <span style={{ fontSize: '0.7rem', fontWeight: '800', color: THEME.inkMuted, letterSpacing: '0.04em' }}>
                {t.timerLabel}
              </span>
              <span role="timer" aria-live="off" style={{ fontFamily: 'monospace', fontSize: '0.88rem', fontWeight: '800', color: isTimerRunning ? THEME.accent : THEME.ink }}>
                {formatTimer(secondsElapsed)}
              </span>
              <button
                type="button"
                aria-label={isTimerRunning ? t.timerPauseAria : t.timerStartAria}
                onClick={() => setIsTimerRunning(!isTimerRunning)}
                style={{ background: isTimerRunning ? THEME.accent : THEME.ink, color: THEME.surface, border: 'none', padding: '2px 7px', fontSize: '0.7rem', fontWeight: '800', cursor: 'pointer' }}
              >
                {isTimerRunning ? t.timerPause : t.timerStart}
              </button>
              {secondsElapsed > 0 && (
                <button
                  type="button"
                  aria-label={t.timerResetAria}
                  onClick={() => { setIsTimerRunning(false); setSecondsElapsed(0); }}
                  style={{ background: 'transparent', color: THEME.inkMuted, border: 'none', padding: '0 3px', fontSize: '0.75rem', fontWeight: '800', cursor: 'pointer' }}
                >
                  ×
                </button>
              )}
            </div>

            <a href="#guide-methodo" style={{ color: THEME.ink, fontSize: '0.85rem', fontWeight: '600', textDecoration: 'none' }}>
              {t.aboutLink}
            </a>

            <div style={{ display: 'flex', border: `1.5px solid ${THEME.border}` }}>
              <button 
                type="button"
                aria-label="Passer l'interface en français"
                onClick={() => setLang('fr')} 
                style={{ background: lang === 'fr' ? THEME.ink : THEME.surface, color: lang === 'fr' ? THEME.surface : THEME.ink, border: 'none', padding: '4px 10px', cursor: 'pointer', fontSize: '0.8rem', fontWeight: '700' }}
              >
                FR
              </button>
              <button 
                type="button"
                aria-label="Switch interface to English"
                onClick={() => setLang('en')} 
                style={{ background: lang === 'en' ? THEME.ink : THEME.surface, color: lang === 'en' ? THEME.surface : THEME.ink, border: 'none', padding: '4px 10px', cursor: 'pointer', fontSize: '0.8rem', fontWeight: '700' }}
              >
                EN
              </button>
            </div>
          </div>
        </div>
      </nav>

      {/* En-tête éditorial avec H1 orienté mot-clé principal */}
      <header style={{ maxWidth: '880px', margin: '0 auto', padding: '28px 20px 12px 20px', textAlign: 'left', width: '100%', boxSizing: 'border-box' }} className="no-print">
        <h1 style={{ fontSize: '2rem', fontWeight: '800', margin: '0 0 8px 0', color: THEME.ink, letterSpacing: '-0.03em', lineHeight: '1.15' }}>
          {t.h1Title}
        </h1>
        <p style={{ color: THEME.inkMuted, fontSize: '0.98rem', margin: 0, lineHeight: '1.5' }}>
          {t.subtitle}
        </p>
      </header>

      {/* Conteneur central épuré */}
      <main style={{ maxWidth: '880px', width: '100%', margin: '0 auto', padding: '12px 20px 48px 20px', boxSizing: 'border-box' }}>
        
        {/* 1. BOÎTE DE SAISIE DES NOTES TOUT EN HAUT (Action immédiate) */}
        <div className="no-print" style={{ background: THEME.surface, padding: '22px', border: `2px solid ${THEME.border}`, boxShadow: `4px 4px 0px ${THEME.border}` }}>
          
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '10px', flexWrap: 'wrap', gap: '8px' }}>
            <label htmlFor="raw-notes-input" style={{ fontWeight: '800', fontSize: '0.8rem', letterSpacing: '0.06em', color: THEME.ink }}>
              {t.labelInput}
            </label>
            <div style={{ display: 'flex', gap: '8px', alignItems: 'center', flexWrap: 'wrap' }}>
              <span style={{ fontSize: '0.74rem', color: THEME.inkMuted, fontWeight: '600' }}>
                {t.wordsCount(rawText.trim() ? rawText.trim().split(/\s+/).length : 0)}
              </span>
              <button 
                type="button"
                onClick={loadSampleInEditor}
                style={{ background: THEME.surfaceAlt, color: THEME.ink, border: `1.5px solid ${THEME.border}`, padding: '4px 10px', fontSize: '0.75rem', fontWeight: '700', cursor: 'pointer' }}
              >
                {t.testBtn}
              </button>
              <button
                type="button"
                aria-expanded={showContextPanel}
                aria-controls="context-panel"
                onClick={() => setShowContextPanel(!showContextPanel)}
                style={{ background: showContextPanel ? THEME.ink : THEME.surface, color: showContextPanel ? THEME.surface : THEME.ink, border: `1.5px solid ${THEME.border}`, padding: '4px 10px', fontSize: '0.75rem', fontWeight: '700', cursor: 'pointer' }}
              >
                {t.optionsToggle} {participants ? `(${participants.split(',').length})` : ''} {showContextPanel ? '▲' : '▼'}
              </button>
            </div>
          </div>

          {/* Tiroir repliable : Participants & Sessions enregistrées */}
          {showContextPanel && (
            <div id="context-panel" style={{ marginBottom: '14px', padding: '14px', backgroundColor: THEME.bg, border: `1.5px solid ${THEME.border}` }}>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '12px', marginBottom: '14px' }}>
                <div>
                  <label htmlFor="participants-input" style={{ display: 'block', fontWeight: '800', fontSize: '0.7rem', letterSpacing: '0.04em', color: THEME.inkMuted, marginBottom: '4px' }}>
                    {t.participantsLabel}
                  </label>
                  <input
                    type="text"
                    id="participants-input"
                    value={participants}
                    onChange={(e) => setParticipants(e.target.value)}
                    placeholder={t.participantsPlaceholder}
                    style={{ width: '100%', padding: '7px 10px', backgroundColor: THEME.surface, color: THEME.ink, border: `1.5px solid ${THEME.border}`, fontSize: '0.84rem', fontFamily: 'inherit', fontWeight: '600', outline: 'none' }}
                  />
                </div>
                <div>
                  <label htmlFor="absents-input" style={{ display: 'block', fontWeight: '800', fontSize: '0.7rem', letterSpacing: '0.04em', color: THEME.inkMuted, marginBottom: '4px' }}>
                    {t.absentsLabel}
                  </label>
                  <input
                    type="text"
                    id="absents-input"
                    value={absents}
                    onChange={(e) => setAbsents(e.target.value)}
                    placeholder={t.absentsPlaceholder}
                    style={{ width: '100%', padding: '7px 10px', backgroundColor: THEME.surface, color: THEME.ink, border: `1.5px solid ${THEME.borderSubtle}`, fontSize: '0.84rem', fontFamily: 'inherit', outline: 'none' }}
                  />
                </div>
              </div>

              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap', paddingTop: '10px', borderTop: `1px solid ${THEME.borderSubtle}` }}>
                <span style={{ fontSize: '0.72rem', fontWeight: '800', color: THEME.inkMuted }}>
                  {t.historyLabel}
                </span>
                {savedSessions.map(session => {
                  const isCurrent = session.id === activeSessionId;
                  return (
                    <div
                      key={session.id}
                      style={{
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: '2px',
                        backgroundColor: isCurrent ? THEME.ink : THEME.surface,
                        color: isCurrent ? THEME.surface : THEME.ink,
                        border: `1.5px solid ${THEME.border}`,
                        padding: '0 4px 0 0',
                        fontSize: '0.74rem',
                        fontWeight: '700'
                      }}
                    >
                      <button
                        type="button"
                        aria-label={t.loadSessionAria(session.title)}
                        aria-current={isCurrent ? 'true' : undefined}
                        onClick={() => loadSessionFromHistory(session)}
                        style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', background: 'transparent', border: 'none', color: 'inherit', font: 'inherit', padding: '3px 4px 3px 8px', cursor: 'pointer' }}
                      >
                        <span style={{ maxWidth: '130px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                          {session.title}
                        </span>
                        <span style={{ fontSize: '0.68rem', opacity: 0.85 }}>({session.date})</span>
                      </button>
                      <button
                        type="button"
                        aria-label={t.deleteSessionAria(session.title)}
                        onClick={(e) => deleteSessionFromHistory(session.id, e)}
                        style={{ background: 'transparent', border: 'none', color: 'inherit', fontWeight: '800', cursor: 'pointer', padding: '0 2px' }}
                      >
                        ×
                      </button>
                    </div>
                  );
                })}
                <div style={{ marginLeft: 'auto', display: 'flex', gap: '6px', flexWrap: 'wrap' }}>
                  <button type="button" onClick={() => saveCurrentSessionToHistory()} style={toolBtnStyle}>
                    {t.saveMeetingBtn}
                  </button>
                  <button type="button" onClick={startNewMeetingSession} style={{ ...toolBtnStyle, backgroundColor: THEME.ink, color: THEME.surface }}>
                    {t.newMeetingBtn}
                  </button>
                  <button type="button" onClick={handleDeleteAllLocalData} style={{ ...toolBtnStyle, color: THEME.accent, borderColor: THEME.accent }}>
                    {t.deleteAllDataBtn}
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* BARRE D'AIDE À LA SAISIE SIMPLIFIÉE (Marqueurs rapides + Dictée) */}
          <div style={{ 
            display: 'flex', 
            flexWrap: 'wrap', 
            gap: '6px', 
            alignItems: 'center', 
            backgroundColor: THEME.surfaceAlt, 
            border: `1.5px solid ${THEME.border}`, 
            borderBottom: 'none', 
            padding: '7px 10px' 
          }}>
            <button type="button" onClick={() => insertMarkerInTextarea('\nACTION : ')} style={toolBtnStyle}>
              + ACTION
            </button>
            <button type="button" onClick={() => insertMarkerInTextarea('\nDÉCISION : ')} style={toolBtnStyle}>
              + DÉCISION
            </button>
            <button type="button" onClick={() => insertMarkerInTextarea('\nRISQUE : ')} style={toolBtnStyle}>
              + RISQUE
            </button>
            <button type="button" onClick={() => insertMarkerInTextarea(' -> ')} style={toolBtnStyle} title="Assigner une tâche (Prénom -> Action)">
              →
            </button>

            <button
              type="button"
              onClick={toggleVoiceDictation}
              style={{
                ...toolBtnStyle,
                backgroundColor: isListening ? THEME.accent : THEME.surface,
                color: isListening ? '#ffffff' : THEME.ink
              }}
            >
              {isListening ? t.dictateStopBtn : t.dictateBtn}
            </button>

            {rawText && (
              <button 
                type="button" 
                onClick={clearAllEditor} 
                style={{ ...toolBtnStyle, marginLeft: 'auto', backgroundColor: THEME.surface, color: THEME.inkMuted }}
              >
                {t.clearBtn}
              </button>
            )}
          </div>

          {showDictationInfo && !isListening && (
            <div role="dialog" aria-labelledby="dictation-info-title" style={{ backgroundColor: '#fef3c7', color: '#713f12', borderLeft: `1.5px solid ${THEME.border}`, borderRight: `1.5px solid ${THEME.border}`, padding: '10px 12px', fontSize: '0.8rem', lineHeight: '1.5' }}>
              <strong id="dictation-info-title">{t.dictateInfoTitle}</strong>
              <p style={{ margin: '4px 0 8px 0' }}>{t.dictateInfoText}</p>
              <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
                <button type="button" onClick={acceptDictationInfo} style={{ ...toolBtnStyle, backgroundColor: THEME.ink, color: THEME.surface }}>
                  {t.dictateInfoAccept}
                </button>
                <button type="button" onClick={() => setShowDictationInfo(false)} style={toolBtnStyle}>
                  {t.dictateInfoCancel}
                </button>
              </div>
            </div>
          )}

          {isListening && (
            <div style={{ backgroundColor: '#fef3c7', color: '#92400e', borderLeft: `1.5px solid ${THEME.border}`, borderRight: `1.5px solid ${THEME.border}`, padding: '6px 10px', fontSize: '0.75rem', fontWeight: '600' }}>
              {t.dictateNotice}
            </div>
          )}
          
          {/* Zone de saisie en texte brut natif (aucun collage HTML parasite possible) */}
          <textarea
            id="raw-notes-input"
            ref={notesInputRef}
            rows={6}
            value={rawText}
            aria-invalid={Boolean(inputError)}
            onChange={(e) => {
              setRawText(e.target.value);
              if (inputError) setInputError('');
            }}
            placeholder={t.placeholderInput}
            style={{
              width: '100%',
              padding: '14px',
              background: THEME.bg,
              color: THEME.ink,
              border: `1.5px solid ${inputError ? THEME.accent : THEME.border}`,
              fontSize: '0.95rem',
              boxSizing: 'border-box',
              lineHeight: '1.55',
              fontFamily: 'inherit',
              outline: 'none',
              resize: 'vertical'
            }}
          />

          {inputError && (
            <p role="alert" style={{ color: THEME.accent, fontSize: '0.82rem', fontWeight: '700', margin: '8px 0 0 0' }}>
              {inputError === 'empty' ? t.emptyInputError : t.tooShortInputError}
            </p>
          )}
          
          <button 
            type="button"
            onClick={handleProcess}
            style={{ marginTop: '14px', background: THEME.accent, color: '#ffffff', border: `2px solid ${THEME.border}`, padding: '14px 20px', cursor: 'pointer', fontWeight: '800', width: '100%', fontSize: '1rem', letterSpacing: '0.02em', boxShadow: `3px 3px 0px ${THEME.border}` }}
          >
            {t.processBtn}
          </button>
        </div>

        {/* 2. DOCUMENT STRUCTURÉ : Lisible, sans textes coupés ni champs vides */}
        {hasProcessed && (
          <div className="no-print" style={{ marginTop: '28px', background: THEME.surface, padding: '24px', border: `2px solid ${THEME.border}`, boxShadow: `4px 4px 0px ${THEME.border}` }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', borderBottom: `2px solid ${THEME.border}`, paddingBottom: '16px', marginBottom: '20px', flexWrap: 'wrap', gap: '12px' }}>
              <div style={{ flex: 1, minWidth: '220px' }}>
                <div style={{ fontSize: '0.72rem', fontWeight: '800', color: THEME.accent, letterSpacing: '0.06em' }}>
                  {t.titleResult}
                </div>
                <input
                  type="text"
                  aria-label="Titre du compte rendu"
                  value={meetingTitle}
                  onChange={(e) => setMeetingTitle(e.target.value)}
                  placeholder={t.meetingTitlePlaceholder}
                  style={{
                    width: '100%',
                    marginTop: '4px',
                    fontSize: '1.15rem',
                    fontWeight: '800',
                    color: THEME.ink,
                    background: THEME.bg,
                    border: `1px solid ${THEME.borderSubtle}`,
                    padding: '6px 10px',
                    outline: 'none',
                    fontFamily: 'inherit'
                  }}
                />
                <p style={{ color: THEME.inkMuted, fontSize: '0.78rem', margin: '6px 0 0 0' }}>
                  {t.descResult}
                </p>
              </div>
              
              <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap', alignItems: 'center' }}>
                <button 
                  type="button"
                  onClick={copyEmailReady}
                  style={{ background: THEME.ink, color: THEME.surface, border: `1.5px solid ${THEME.border}`, padding: '7px 12px', cursor: 'pointer', fontSize: '0.8rem', fontWeight: '700' }}
                >
                  {t.copyEmail}
                </button>
                <button 
                  type="button"
                  onClick={downloadDocx}
                  style={{ background: THEME.surfaceAlt, color: THEME.ink, border: `1.5px solid ${THEME.border}`, padding: '7px 12px', cursor: 'pointer', fontSize: '0.8rem', fontWeight: '700' }}
                >
                  {t.downloadDocx}
                </button>
                <button 
                  type="button"
                  onClick={() => window.print()}
                  style={{ background: THEME.surface, color: THEME.ink, border: `1.5px solid ${THEME.border}`, padding: '7px 12px', cursor: 'pointer', fontSize: '0.8rem', fontWeight: '600' }}
                >
                  {t.printPdf}
                </button>
                <button 
                  type="button"
                  onClick={copyToClipboard}
                  style={{ background: THEME.surface, color: THEME.ink, border: `1.5px solid ${THEME.border}`, padding: '7px 12px', cursor: 'pointer', fontSize: '0.8rem', fontWeight: '600' }}
                >
                  {t.copyMd}
                </button>
                <button 
                  type="button"
                  onClick={downloadMarkdown}
                  style={{ background: THEME.surface, color: THEME.ink, border: `1.5px solid ${THEME.border}`, padding: '7px 12px', cursor: 'pointer', fontSize: '0.8rem', fontWeight: '600' }}
                >
                  {t.downloadMd}
                </button>
              </div>
            </div>

            <div style={{ display: 'grid', gap: '20px' }}>
              {Object.keys(t.categories).map(catKey => {
                const cat = t.categories[catKey];
                const catItems = items.filter(i => i.category === catKey);
                return (
                  <div key={catKey} style={{ background: THEME.bg, padding: '16px', border: `1.5px solid ${THEME.border}` }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px', borderBottom: `1px solid ${THEME.borderSubtle}`, paddingBottom: '8px' }}>
                      <h2 style={{ color: THEME.ink, fontSize: '0.9rem', fontWeight: '800', letterSpacing: '0.04em', margin: 0, display: 'flex', alignItems: 'center', gap: '8px' }}>
                        <span style={{ backgroundColor: THEME.ink, color: THEME.surface, padding: '2px 6px', fontSize: '0.72rem' }}>
                          {cat.tag}
                        </span>
                        {cat.label}
                        <span style={{ color: THEME.inkMuted, fontSize: '0.8rem', fontWeight: '600' }}>
                          ({catItems.length})
                        </span>
                      </h2>
                      <button
                        type="button"
                        onClick={() => addItem(catKey)}
                        style={{ background: THEME.surface, color: THEME.ink, border: `1px solid ${THEME.border}`, padding: '3px 10px', fontSize: '0.75rem', cursor: 'pointer', fontWeight: '700' }}
                      >
                        {t.addBtn}
                      </button>
                    </div>

                    {catItems.length > 0 ? (
                      <div style={{ display: 'grid', gap: '8px' }}>
                        {catItems.map(item => {
                          const isMenuOpen = openMenuId === item.id;
                          const isMetaExpanded = !!expandedMetaIds[item.id];
                          const hasAnyMeta = Boolean(item.assignee || item.deadline || item.budget);

                          return (
                            <div key={item.id} style={{ display: 'flex', flexDirection: 'column', gap: '6px', background: THEME.surface, padding: '10px 14px', border: `1px solid ${THEME.borderSubtle}` }}>
                              <div style={{ display: 'flex', alignItems: 'flex-start', gap: '8px' }}>
                                {catKey === 'actions' && (
                                  <input 
                                    type="checkbox"
                                    aria-label={`Marquer comme terminé : ${item.text}`}
                                    checked={item.done}
                                    onChange={(e) => updateItem(item.id, 'done', e.target.checked)}
                                    style={{ accentColor: THEME.accent, width: '16px', height: '16px', marginTop: '4px', cursor: 'pointer', flexShrink: 0 }} 
                                  />
                                )}

                                <AutoResizeTextarea
                                  value={item.text}
                                  onChange={(e) => updateItem(item.id, 'text', e.target.value)}
                                  done={item.done}
                                  isBold={item.isBold}
                                  isUnderline={item.isUnderline}
                                  ariaLabel="Texte du point de réunion"
                                />

                                {/* Contrôles de ligne condensés : Bouton menu "•••" + Suppression */}
                                <div style={{ display: 'flex', alignItems: 'center', gap: '4px', flexShrink: 0 }}>
                                  <button
                                    type="button"
                                    aria-label="Options de mise en forme et de déplacement"
                                    onClick={() => setOpenMenuId(isMenuOpen ? null : item.id)}
                                    style={{
                                      background: isMenuOpen ? THEME.ink : THEME.surfaceAlt,
                                      color: isMenuOpen ? THEME.surface : THEME.ink,
                                      border: `1px solid ${THEME.border}`,
                                      padding: '2px 7px',
                                      fontSize: '0.72rem',
                                      fontWeight: '800',
                                      cursor: 'pointer'
                                    }}
                                  >
                                    •••
                                  </button>
                                  <button
                                    type="button"
                                    aria-label="Supprimer cette ligne"
                                    onClick={() => deleteItem(item.id)}
                                    style={{ background: THEME.surface, color: THEME.inkMuted, border: `1px solid ${THEME.borderSubtle}`, cursor: 'pointer', fontSize: '0.78rem', fontWeight: '800', padding: '2px 6px' }}
                                  >
                                    ×
                                  </button>
                                </div>
                              </div>

                              {/* Menu d'options déroulant au clic sur ••• */}
                              {isMenuOpen && (
                                <div style={{ display: 'flex', alignItems: 'center', gap: '6px', flexWrap: 'wrap', padding: '6px 8px', backgroundColor: THEME.bg, border: `1px solid ${THEME.borderSubtle}` }}>
                                  <button
                                    type="button"
                                    aria-label="Mettre en gras"
                                    onClick={() => updateItem(item.id, 'isBold', !item.isBold)}
                                    style={{ background: item.isBold ? THEME.ink : THEME.surface, color: item.isBold ? THEME.surface : THEME.ink, border: `1px solid ${THEME.border}`, padding: '2px 7px', fontSize: '0.72rem', fontWeight: '800', cursor: 'pointer' }}
                                  >
                                    B
                                  </button>
                                  <button
                                    type="button"
                                    aria-label="Souligner"
                                    onClick={() => updateItem(item.id, 'isUnderline', !item.isUnderline)}
                                    style={{ background: item.isUnderline ? THEME.ink : THEME.surface, color: item.isUnderline ? THEME.surface : THEME.ink, border: `1px solid ${THEME.border}`, padding: '2px 7px', fontSize: '0.72rem', textDecoration: 'underline', cursor: 'pointer' }}
                                  >
                                    U
                                  </button>
                                  <button
                                    type="button"
                                    aria-label="Barrer"
                                    onClick={() => updateItem(item.id, 'done', !item.done)}
                                    style={{ background: item.done ? THEME.ink : THEME.surface, color: item.done ? THEME.surface : THEME.ink, border: `1px solid ${THEME.border}`, padding: '2px 7px', fontSize: '0.72rem', textDecoration: 'line-through', cursor: 'pointer' }}
                                  >
                                    S
                                  </button>
                                  <button
                                    type="button"
                                    aria-label="Monter la ligne"
                                    onClick={() => moveItem(item.id, -1)}
                                    style={{ background: THEME.surface, color: THEME.ink, border: `1px solid ${THEME.borderSubtle}`, padding: '2px 6px', fontSize: '0.72rem', cursor: 'pointer' }}
                                  >
                                    ↑
                                  </button>
                                  <button
                                    type="button"
                                    aria-label="Descendre la ligne"
                                    onClick={() => moveItem(item.id, 1)}
                                    style={{ background: THEME.surface, color: THEME.ink, border: `1px solid ${THEME.borderSubtle}`, padding: '2px 6px', fontSize: '0.72rem', cursor: 'pointer' }}
                                  >
                                    ↓
                                  </button>
                                  <select
                                    aria-label="Changer de catégorie"
                                    value={item.category}
                                    onChange={(e) => updateItem(item.id, 'category', e.target.value)}
                                    style={{ background: THEME.surface, color: THEME.ink, border: `1px solid ${THEME.border}`, padding: '2px 6px', fontSize: '0.72rem', fontWeight: '700', cursor: 'pointer' }}
                                  >
                                    {Object.keys(t.categories).map(cKey => (
                                      <option key={cKey} value={cKey}>{t.categories[cKey].shortLabel}</option>
                                    ))}
                                  </select>
                                  <button
                                    type="button"
                                    onClick={() => setExpandedMetaIds(prev => ({ ...prev, [item.id]: !prev[item.id] }))}
                                    style={{ background: THEME.surface, color: THEME.ink, border: `1px solid ${THEME.border}`, padding: '2px 8px', fontSize: '0.72rem', fontWeight: '700', cursor: 'pointer', marginLeft: 'auto' }}
                                  >
                                    {t.addMetaBtn}
                                  </button>
                                </div>
                              )}

                              {/* Métadonnées : N'affiche QUE les champs remplis (ou tous si l'utilisateur a cliqué sur "+ Détails") */}
                              {(hasAnyMeta || isMetaExpanded) && (
                                <div style={{ display: 'flex', gap: '12px', paddingLeft: catKey === 'actions' ? '24px' : '0px', flexWrap: 'wrap', fontSize: '0.75rem', color: THEME.inkMuted, fontWeight: '600' }}>
                                  {(item.assignee || isMetaExpanded) && (
                                    <span style={{ display: 'inline-flex', alignItems: 'center', gap: '4px', backgroundColor: THEME.bg, padding: '2px 8px', border: `1px solid ${THEME.borderSubtle}` }}>
                                      Resp :
                                      <input
                                        type="text"
                                        aria-label="Responsable"
                                        placeholder="Ajouter..."
                                        value={item.assignee}
                                        onChange={(e) => updateItem(item.id, 'assignee', e.target.value)}
                                        style={{ background: 'transparent', color: THEME.ink, border: 'none', fontSize: '0.75rem', fontWeight: '700', width: `${Math.max(70, (item.assignee.length + 2) * 7)}px`, outline: 'none' }}
                                      />
                                    </span>
                                  )}
                                  {(item.deadline || isMetaExpanded) && (
                                    <span style={{ display: 'inline-flex', alignItems: 'center', gap: '4px', backgroundColor: THEME.bg, padding: '2px 8px', border: `1px solid ${THEME.borderSubtle}` }}>
                                      {getDateLabel(item.category)} :
                                      <input
                                        type="text"
                                        aria-label={getDateLabel(item.category)}
                                        placeholder="Ajouter..."
                                        value={item.deadline}
                                        onChange={(e) => updateItem(item.id, 'deadline', e.target.value)}
                                        style={{ background: 'transparent', color: THEME.ink, border: 'none', fontSize: '0.75rem', fontWeight: '700', width: `${Math.max(85, (item.deadline.length + 2) * 7)}px`, outline: 'none' }}
                                      />
                                    </span>
                                  )}
                                  {(item.budget || isMetaExpanded) && (
                                    <span style={{ display: 'inline-flex', alignItems: 'center', gap: '4px', backgroundColor: THEME.bg, padding: '2px 8px', border: `1px solid ${THEME.borderSubtle}` }}>
                                      Budget :
                                      <input
                                        type="text"
                                        aria-label="Budget"
                                        placeholder="Ajouter..."
                                        value={item.budget}
                                        onChange={(e) => updateItem(item.id, 'budget', e.target.value)}
                                        style={{ background: 'transparent', color: THEME.accent, border: 'none', fontSize: '0.75rem', fontWeight: '800', width: `${Math.max(65, (item.budget.length + 2) * 7)}px`, outline: 'none' }}
                                      />
                                    </span>
                                  )}
                                </div>
                              )}
                            </div>
                          );
                        })}
                      </div>
                    ) : (
                      <p style={{ color: THEME.inkMuted, margin: 0, fontSize: '0.85rem' }}>
                        {t.emptyCategory}
                      </p>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* EXPORT PDF PRO (Visible uniquement à l'impression Ctrl+P) */}
        {hasProcessed && (
          <PrintView items={items} meetingTitle={meetingTitle} participants={participants} absents={absents} secondsElapsed={secondsElapsed} lang={lang} t={t} />
        )}

        <BeforeAfter t={t} />

        <AdSlot label={t.adText} insRef={adRef} />

        <GuideAndFaq t={t} />

      </main>

      {/* Notification globale, annoncée aux lecteurs d'écran (RGAA 7.5) */}
      <div role="status" aria-live="polite" className="no-print" style={{ position: 'fixed', bottom: '20px', left: '50%', transform: 'translateX(-50%)', zIndex: 50, maxWidth: '90vw' }}>
        {copyFeedback && (
          <div style={{ background: THEME.ink, color: THEME.surface, padding: '10px 16px', fontSize: '0.85rem', fontWeight: 700, border: `2px solid ${THEME.accent}`, boxShadow: `3px 3px 0 ${THEME.accent}` }}>
            ✓ {copyFeedback}
          </div>
        )}
      </div>

      <SiteFooter
        t={t}
        onNavigate={navigateTo}
        onManageCookies={openCookieSettings}
        onDeleteData={handleDeleteAllLocalData}
      />

    </div>
  );
}
