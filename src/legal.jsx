import { StrictMode, useState } from 'react'
import { createRoot } from 'react-dom/client'
import '@fontsource-variable/inter'
import './index.css'
import LegalPage from './components/LegalPage.jsx'
import { clearLocalData, openCookieSettings } from './lib/privacy.js'

function LegalApp() {
  const [message, setMessage] = useState('')
  const notify = (msg) => {
    setMessage(msg)
    setTimeout(() => setMessage(''), 4000)
  }
  const deleteData = () => {
    if (!window.confirm('Voulez-vous vraiment supprimer toutes vos notes et sessions enregistrées dans ce navigateur ?')) return
    clearLocalData()
    notify('Toutes les données locales ont été supprimées')
  }
  const manageCookies = () => openCookieSettings(() =>
    notify("Le gestionnaire de cookies n'a pas pu se charger (bloqueur de publicité ?). Vous pouvez supprimer les cookies depuis les réglages de votre navigateur.")
  )
  return (
    <>
      <LegalPage onDeleteData={deleteData} onManageCookies={manageCookies} deleteLabel="Supprimer mes données locales" />
      <div role="status" aria-live="polite" style={{ position: 'fixed', bottom: '20px', left: '50%', transform: 'translateX(-50%)', zIndex: 50, maxWidth: '90vw' }}>
        {message && (
          <div style={{ background: '#1c1c21', color: '#ffffff', padding: '10px 16px', fontSize: '0.85rem', fontWeight: 700 }}>✓ {message}</div>
        )}
      </div>
    </>
  )
}

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <LegalApp />
  </StrictMode>,
)
