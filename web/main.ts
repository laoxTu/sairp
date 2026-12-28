import { loadTranslations } from '@angular/localize';

async function main() {
  // 1. 获取当前语言
  const locale = localStorage.getItem('locale') || '';

  // 2. 加载语言包
  let response = await fetch(`/locale/messages${locale}.json`);
  if (!response.ok && locale) {
    response = await fetch('/locale/messages.json');
  }

  if (!response.ok) {
    throw new Error(`Failed to load locale: ${locale}`);
  }

  const json = await response.json();

  // 3. 注册翻译
  loadTranslations(json.translations ?? json);

  // 4. 加载 Angular 应用
  const { bootstrap } = await import('./bootstrap');

  // 5. 启动
  await bootstrap();
}

main().catch(console.error);
