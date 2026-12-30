import { Injectable } from '@angular/core';

import { defaultLocale, Locale, locales } from '@/generals/constants.js';

@Injectable({ providedIn: 'root' })
export class LocaleService {
  get current(): Locale | undefined {
    const code = localStorage.getItem('locale');
    return locales[code ?? ''] ?? defaultLocale;
  }

  set current(locale) {
    if (locale === this.current) return;
    localStorage.setItem('locale', locale?.code ?? '');
    location.reload();
  }
}
