export interface Locale {
  code: string;
  name: string;
  file: string;
  icon: string;
}

export const defaultLocale = {
  code: 'zh',
  file: 'messages.json',
  name: '简体中文',
  icon: '中',
};

export const locales: Record<string, Locale> = {
  zh: defaultLocale,
  en: {
    code: 'en',
    file: 'messages.en.json',
    name: 'English',
    icon: 'EN',
  },
};
