import { registerSW } from 'virtual:pwa-register'

let initialized = false
let deferredInstallPrompt = null
const installListeners = new Set()

export function safeLocalStorageGet(key, fallback = null) {
  try {
    const value = window.localStorage.getItem(key)
    return value !== null ? value : fallback
  } catch {
    return fallback
  }
}

export function safeLocalStorageSet(key, value) {
  try {
    window.localStorage.setItem(key, value)
    return true
  } catch {
    return false
  }
}

export function safeSessionStorageGet(key, fallback = null) {
  try {
    const value = window.sessionStorage.getItem(key)
    return value !== null ? value : fallback
  } catch {
    return fallback
  }
}

export function safeSessionStorageSet(key, value) {
  try {
    window.sessionStorage.setItem(key, value)
    return true
  } catch {
    return false
  }
}

export function safeSessionStorageClear() {
  try {
    window.sessionStorage.clear()
  } catch {
    // ignore restricted storage errors
  }
}

export function isRunningStandalone() {
  if (typeof window === 'undefined') return false
  return Boolean(
    window.matchMedia?.('(display-mode: standalone)')?.matches ||
    window.matchMedia?.('(display-mode: fullscreen)')?.matches ||
    window.navigator?.standalone === true
  )
}

function notifyInstallListeners() {
  installListeners.forEach((listener) => {
    try {
      listener(deferredInstallPrompt)
    } catch {
      // ignore subscriber errors
    }
  })
}

export function getDeferredInstallPrompt() {
  return deferredInstallPrompt
}

export function subscribeInstallPrompt(listener) {
  installListeners.add(listener)
  listener(deferredInstallPrompt)
  return () => {
    installListeners.delete(listener)
  }
}

export async function triggerInstallPrompt() {
  if (!deferredInstallPrompt) return { outcome: 'unavailable' }

  const promptEvent = deferredInstallPrompt
  deferredInstallPrompt = null
  notifyInstallListeners()

  await promptEvent.prompt()
  const choice = await promptEvent.userChoice
  return choice
}

export function initPWA() {
  if (initialized || typeof window === 'undefined') return
  initialized = true

  // Capture beforeinstallprompt immediately before React mounts so it is never missed
  window.addEventListener('beforeinstallprompt', (event) => {
    event.preventDefault()
    deferredInstallPrompt = event
    notifyInstallListeners()
  })

  window.addEventListener('appinstalled', () => {
    deferredInstallPrompt = null
    notifyInstallListeners()
  })

  // Register Service Worker with immediate caching and automatic update checks
  registerSW({
    immediate: true,
    onNeedRefresh() {
      console.info('Balubal GAD: Updating offline app to the latest version.')
    },
    onOfflineReady() {
      console.info('Balubal GAD: App assets are cached and ready for offline use.')
    },
    onRegisteredSW(_swUrl, registration) {
      if (!registration) return

      const checkForUpdate = () => {
        if (navigator.onLine) {
          registration.update().catch(() => {
            // ignore transient offline update errors
          })
        }
      }

      window.addEventListener('online', checkForUpdate)
      document.addEventListener('visibilitychange', () => {
        if (document.visibilityState === 'visible') {
          checkForUpdate()
        }
      })
    },
    onRegisterError(error) {
      console.error('Balubal GAD: Service worker registration failed:', error)
    },
  })
}
