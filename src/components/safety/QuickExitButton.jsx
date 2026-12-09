import React, { useEffect, useCallback } from 'react'
import { useLanguage } from '../../context/LanguageContext'
import { LogOut } from 'lucide-react'
import { safeSessionStorageClear } from '../../utils/pwa'

export const QuickExitButton = ({ onOfflineExit }) => {
  const { t } = useLanguage()

  const executeQuickExit = useCallback(() => {
    // 1. Clear session and any temporary entries
    safeSessionStorageClear()

    // 2. When offline in an installed PWA, immediately conceal behind the local decoy screen
    // instead of trapping the standalone app on an unreachable browser error page.
    if (!navigator.onLine && typeof onOfflineExit === 'function') {
      onOfflineExit()
      return
    }

    // 3. Online: replace current location so "Back" button does not return to VAWC page
    window.location.replace('https://www.google.com')
  }, [onOfflineExit])

  // Keyboard shortcut listener: Escape key triggers quick exit
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') {
        executeQuickExit()
      }
    }

    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [executeQuickExit])

  return (
    <button
      type="button"
      id="quick-exit-btn"
      className="quick-exit-fab"
      onClick={executeQuickExit}
      title="Press to instantly leave this page (or press ESC key)"
      aria-label="Quick Exit to safe page"
    >
      <LogOut size={18} className="quick-exit-icon" />
      <span>{t('quickExit')}</span>
    </button>
  )
}
