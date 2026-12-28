import { Injectable } from '@angular/core';

interface Locale {
  code: string;
  name: string;
}

export const locales: Record<string, Locale> = {
  '': {
    code: '',
    name: '简体中文',
  },
  '.en': {
    code: '.en',
    name: 'English',
  },
};

@Injectable({ providedIn: 'root' })
export class LocaleService {
  get current(): Locale | undefined {
    const code = localStorage.getItem('locale');
    return locales[code ?? ''];
  }

  set current(locale) {
    if (locale === this.current) return;
    localStorage.setItem('locale', locale?.code ?? '');
    location.reload();
  }
}
