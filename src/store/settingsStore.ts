import { create } from 'zustand';
import { AppSettings, ThemeMode } from '../types';
import { storageService } from '../services/storageService';
import { soundService } from '../services/soundService';
import { vibrationService } from '../services/vibrationService';

interface SettingsStore extends AppSettings {
  setTheme: (theme: ThemeMode) => void;
  setSound: (enabled: boolean) => void;
  setMusic: (enabled: boolean) => void;
  setVibration: (enabled: boolean) => void;
  setReducedMotion: (enabled: boolean) => void;
  setHighContrast: (enabled: boolean) => void;
  resetSettings: () => void;
}

const DEFAULT_SETTINGS: AppSettings = {
  theme: 'dark',
  sound: true,
  music: true,
  vibration: true,
  reducedMotion: false,
  highContrast: false,
};

const savedSettings = storageService.get<AppSettings>('settings', DEFAULT_SETTINGS);

function applyTheme(theme: ThemeMode) {
  if (typeof document === 'undefined') return;
  const root = document.documentElement;
  root.classList.remove('light', 'dark');

  if (theme === 'system') {
    const isDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
    root.classList.add(isDark ? 'dark' : 'light');
  } else {
    root.classList.add(theme);
  }
}

// Initial apply
applyTheme(savedSettings.theme);
soundService.setMuted(!savedSettings.sound);
vibrationService.setEnabled(savedSettings.vibration);

export const useSettingsStore = create<SettingsStore>((set, get) => ({
  ...savedSettings,

  setTheme: (theme: ThemeMode) => {
    set({ theme });
    applyTheme(theme);
    storageService.set('settings', { ...get(), theme });
  },

  setSound: (sound: boolean) => {
    set({ sound });
    soundService.setMuted(!sound);
    storageService.set('settings', { ...get(), sound });
  },

  setMusic: (music: boolean) => {
    set({ music });
    storageService.set('settings', { ...get(), music });
  },

  setVibration: (vibration: boolean) => {
    set({ vibration });
    vibrationService.setEnabled(vibration);
    storageService.set('settings', { ...get(), vibration });
  },

  setReducedMotion: (reducedMotion: boolean) => {
    set({ reducedMotion });
    storageService.set('settings', { ...get(), reducedMotion });
  },

  setHighContrast: (highContrast: boolean) => {
    set({ highContrast });
    storageService.set('settings', { ...get(), highContrast });
  },

  resetSettings: () => {
    set(DEFAULT_SETTINGS);
    applyTheme(DEFAULT_SETTINGS.theme);
    soundService.setMuted(!DEFAULT_SETTINGS.sound);
    vibrationService.setEnabled(DEFAULT_SETTINGS.vibration);
    storageService.set('settings', DEFAULT_SETTINGS);
  },
}));
