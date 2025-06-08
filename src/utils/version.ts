let currentVersion: string | undefined

export async function loadVersion(): Promise<void> {
  try {
    const res = await fetch(import.meta.env.VITE_BASE_PATH+'version.json', { cache: 'no-cache' })
    const data = await res.json()
    currentVersion = data.version
  } catch (err) {
    console.error('Failed to load version:', err)
  }
}

export async function checkVersion(): Promise<void> {
  try {
    const res = await fetch(import.meta.env.VITE_BASE_PATH+'version.json', { cache: 'no-cache' })
    const data = await res.json()
    if (currentVersion && data.version !== currentVersion) {
      window.location.reload()
    }
  } catch (err) {
    console.error('Failed to check version:', err)
  }
}
