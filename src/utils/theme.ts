import type { AccentTheme } from '../types/internship';

const ACCENT_THEME_STORAGE_KEY = 'nande_accent_theme';

export interface AccentThemeOption {
  id: AccentTheme;
  label: string;
  subtitle: string;
  swatchStart: string;
  swatchEnd: string;
}

export const ACCENT_THEME_OPTIONS: AccentThemeOption[] = [
  {
    id: 'original',
    label: 'Original',
    subtitle: 'Índigo y magenta',
    swatchStart: '#5b6cf9',
    swatchEnd: '#d4145a',
  },
  {
    id: 'ocean',
    label: 'Océano',
    subtitle: 'Zafiro y cian',
    swatchStart: '#2563eb',
    swatchEnd: '#06b6d4',
  },
  {
    id: 'forest',
    label: 'Bosque',
    subtitle: 'Esmeralda y jade',
    swatchStart: '#059669',
    swatchEnd: '#10b981',
  },
  {
    id: 'minimal',
    label: 'Grafito',
    subtitle: 'Acero monocromo',
    swatchStart: '#27272a',
    swatchEnd: '#71717a',
  },
];

export function loadAccentTheme(): AccentTheme {
  try {
    const raw = localStorage.getItem(ACCENT_THEME_STORAGE_KEY);
    if (
      raw === 'original' ||
      raw === 'ocean' ||
      raw === 'forest' ||
      raw === 'minimal'
    ) {
      return raw;
    }
  } catch {
    // Ignore storage read errors
  }
  return 'original';
}

export function saveAccentTheme(theme: AccentTheme): void {
  try {
    localStorage.setItem(ACCENT_THEME_STORAGE_KEY, theme);
  } catch {
    // Ignore storage write errors
  }
}
