const STORAGE_KEY = 'cv-analyzer-access-code';

// sessionStorage can throw (private windows, blocked site data); the app must work without it.
export function getAccessCode(): string {
  try {
    return sessionStorage.getItem(STORAGE_KEY) ?? '';
  } catch {
    return '';
  }
}

export function setAccessCode(code: string): void {
  try {
    sessionStorage.setItem(STORAGE_KEY, code);
  } catch {
    // Not persisted: the code is only lost on reload.
  }
}

export function accessHeaders(): Record<string, string> {
  const code = getAccessCode();
  return code ? { 'X-Access-Code': code } : {};
}
