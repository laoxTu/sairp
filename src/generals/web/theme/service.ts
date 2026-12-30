import { Injectable } from '@angular/core';

export interface Theme {
  code: string;
  icon: string;
}

export const themes: Record<'light' | 'dark', Theme> = {
  light: {
    code: 'light',
    icon: 'i:l:sun',
  },
  dark: {
    code: 'dark',
    icon: 'i:l:moon',
  },
};

@Injectable({ providedIn: 'root' })
export class ThemeService {
  private readonly storageKey = 'theme';

  constructor() {
    document.documentElement.classList.toggle(
      'dark',
      localStorage.getItem(this.storageKey) === 'dark',
    );
  }

  get currentTheme() {
    const theme = localStorage.getItem(this.storageKey);
    return theme === 'dark' ? themes.dark : themes.light;
  }
  set currentTheme({ code }) {
    document.documentElement.classList.toggle('dark', code === 'dark');
    localStorage.setItem(this.storageKey, code);
  }

  toggleTheme() {
    const isDark = document.documentElement.classList.contains('dark');
    this.currentTheme = isDark ? themes.light : themes.dark;
  }
}
