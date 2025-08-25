const STORAGE_KEYS = {
  PAYMENT_DRAFT: 'payment_draft',
  PAYMENT_FILTERS: 'payment_filters',
} as const;

export function saveDraft(data: any): void {
  try {
    localStorage.setItem(STORAGE_KEYS.PAYMENT_DRAFT, JSON.stringify(data));
  } catch (error) {
    console.warn('Failed to save draft to localStorage:', error);
  }
}

export function loadDraft(): any {
  try {
    const data = localStorage.getItem(STORAGE_KEYS.PAYMENT_DRAFT);
    return data ? JSON.parse(data) : null;
  } catch (error) {
    console.warn('Failed to load draft from localStorage:', error);
    return null;
  }
}

export function clearDraft(): void {
  try {
    localStorage.removeItem(STORAGE_KEYS.PAYMENT_DRAFT);
  } catch (error) {
    console.warn('Failed to clear draft from localStorage:', error);
  }
}

export function saveFilters(filters: any): void {
  try {
    localStorage.setItem(STORAGE_KEYS.PAYMENT_FILTERS, JSON.stringify(filters));
  } catch (error) {
    console.warn('Failed to save filters to localStorage:', error);
  }
}

export function loadFilters(): any {
  try {
    const data = localStorage.getItem(STORAGE_KEYS.PAYMENT_FILTERS);
    return data ? JSON.parse(data) : {};
  } catch (error) {
    console.warn('Failed to load filters from localStorage:', error);
    return {};
  }
}