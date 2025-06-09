const CURRENT_VERSION_KEY = 'CURRENT_VERSION'
const CURRENT_BUILD_TIME_KEY = 'CURRENT_BUILD_TIME'

function getStoredVersion(): string | null {
  return sessionStorage.getItem(CURRENT_VERSION_KEY)
}

function getStoredBuildTime(): string | null {
  return sessionStorage.getItem(CURRENT_BUILD_TIME_KEY)
}

export async function loadVersion(): Promise<void> {
  try {
    const res = await fetch(import.meta.env.VITE_BASE_PATH+'version.json', { cache: 'no-cache' })
    const data = await res.json()
    sessionStorage.setItem(CURRENT_VERSION_KEY, data.version)
    sessionStorage.setItem(CURRENT_BUILD_TIME_KEY, data.lastBuildTime)
  } catch (err) {
    console.error('Failed to load version:', err)
  }
}

export async function checkVersion(targetUrl?: string): Promise<void> {
  try {
    const res = await fetch(import.meta.env.VITE_BASE_PATH+'version.json', { cache: 'no-cache' })
    const data = await res.json()
    const storedVersion = getStoredVersion()
    const storedBuildTime = getStoredBuildTime()
    if (
      storedVersion &&
      storedBuildTime &&
      (data.version !== storedVersion || data.lastBuildTime !== storedBuildTime)
    ) {
      if (targetUrl) {
        window.location.href = targetUrl
      } else {
        window.location.reload()
      }
    }
  } catch (err) {
    console.error('Failed to check version:', err)
  }
}
