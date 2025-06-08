let currentVersion: string | undefined
let currentBuildTime: string | undefined

export async function loadVersion(): Promise<void> {
  try {
    const res = await fetch(import.meta.env.VITE_BASE_PATH+'version.json', { cache: 'no-cache' })
    const data = await res.json()
    currentVersion = data.version
    currentBuildTime = data.lastBuildTime
  } catch (err) {
    console.error('Failed to load version:', err)
  }
}

export async function checkVersion(): Promise<void> {
  try {
    const res = await fetch(import.meta.env.VITE_BASE_PATH+'version.json', { cache: 'no-cache' })
    const data = await res.json()
    if (
      currentVersion &&
      currentBuildTime &&
      (data.version !== currentVersion || data.lastBuildTime !== currentBuildTime)
    ) {
      window.location.reload()
    }
  } catch (err) {
    console.error('Failed to check version:', err)
  }
}
