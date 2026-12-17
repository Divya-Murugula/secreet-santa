const STORAGE_KEY = 'secretSantaExchanges';

export function loadExchanges() {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEY)) || [];
  } catch {
    return [];
  }
}

export function saveExchanges(exchanges) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(exchanges));
}