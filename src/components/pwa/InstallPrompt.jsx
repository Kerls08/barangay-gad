import React, { useState, useEffect } from 'react'
import { useLanguage } from '../../context/LanguageContext'
import { Download, X, Smartphone } from 'lucide-react'
import {
  getDeferredInstallPrompt,
  isRunningStandalone,
  safeLocalStorageGet,
  safeLocalStorageSet,
  subscribeInstallPrompt,
  triggerInstallPrompt,
} from '../../utils/pwa'

export const InstallPrompt = () => {
  const { t } = useLanguage()
  const [canInstall, setCanInstall] = useState(() => Boolean(getDeferredInstallPrompt()))
  const [dismissed, setDismissed] = useState(() => safeLocalStorageGet('pwa_prompt_dismissed') === 'true')
  const [standalone, setStandalone] = useState(() => isRunningStandalone())

  useEffect(() => {
    const unsubscribe = subscribeInstallPrompt((promptEvent) => {
      setCanInstall(Boolean(promptEvent))
    })

    const mediaQuery = window.matchMedia?.('(display-mode: standalone)')
    const handleDisplayModeChange = () => {
      setStandalone(isRunningStandalone())
    }

    if (mediaQuery?.addEventListener) {
      mediaQuery.addEventListener('change', handleDisplayModeChange)
    }

    return () => {
      unsubscribe()
      if (mediaQuery?.removeEventListener) {
        mediaQuery.removeEventListener('change', handleDisplayModeChange)
      }
    }
  }, [])

  const handleInstall = async () => {
    const { outcome } = await triggerInstallPrompt()
    if (outcome === 'accepted') {
      setCanInstall(false)
    }
  }

  const handleDismiss = () => {
    setDismissed(true)
    safeLocalStorageSet('pwa_prompt_dismissed', 'true')
  }

  if (standalone || dismissed || !canInstall) return null

  return (
    <div className="pwa-banner" role="region" aria-label="Install App">
      <div className="pwa-banner-content">
        <Smartphone size={28} style={{ color: '#fef08a', flexShrink: 0 }} />
        <div>
          <div style={{ fontWeight: '700', fontSize: '0.9rem' }}>
            {t('pwaInstallTitle')}
          </div>
          <div style={{ fontSize: '0.78rem', color: '#e9d5ff', marginTop: '2px' }}>
            {t('pwaInstallDesc')}
          </div>
        </div>
      </div>
      <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexShrink: 0 }}>
        <button
          type="button"
          className="pwa-banner-btn"
          onClick={handleInstall}
        >
          <Download size={14} style={{ display: 'inline', marginRight: '4px' }} />
          {t('pwaInstallBtn')}
        </button>
        <button
          type="button"
          onClick={handleDismiss}
          style={{ background: 'transparent', border: 'none', color: '#cbd5e1', cursor: 'pointer', padding: '4px' }}
          aria-label="Dismiss install banner"
        >
          <X size={16} />
        </button>
      </div>
    </div>
  )
}
