const STORAGE_PREFIX = 'tripwallet:'

export const appStorage = {
  get<T>(key: string): T | null {
    const raw = localStorage.getItem(`${STORAGE_PREFIX}${key}`)
    if (!raw) return null

    try {
      return JSON.parse(raw) as T
    } catch {
      return null
    }
  },

  set<T>(key: string, value: T) {
    localStorage.setItem(`${STORAGE_PREFIX}${key}`, JSON.stringify(value))
  },

  remove(key: string) {
    localStorage.removeItem(`${STORAGE_PREFIX}${key}`)
  },
}
