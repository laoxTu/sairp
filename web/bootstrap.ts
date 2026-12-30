/// <reference types="@angular/localize" />
import { registerLocaleData } from '@angular/common';
import { provideHttpClient, withInterceptors } from '@angular/common/http';
import zh from '@angular/common/locales/zh';
import { Component, provideBrowserGlobalErrorListeners } from '@angular/core';
import { bootstrapApplication } from '@angular/platform-browser';
import { RouterOutlet } from '@angular/router';
import { provideMonacoEditor } from 'ngx-monaco-editor-v2';
import { ConfirmationService, MessageService } from 'primeng/api';
import { providePrimeNG } from 'primeng/config';
import { ConfirmDialogModule } from 'primeng/confirmdialog';
import { ToastModule } from 'primeng/toast';

import { provideModules } from '@g/web/provides';

import { provideRouter } from './routes';
import { theme } from './theme';

registerLocaleData(zh, 'zh-CN');

@Component({
  imports: [RouterOutlet, ToastModule, ConfirmDialogModule],
  selector: 'body',
  template: `<router-outlet /><p-toast /><p-confirmdialog
      [style]="{ minWidth: '24rem', maxWidth: '95%' }"
    />`,
  providers: [],
})
export class App {}

export function bootstrap() {
  return bootstrapApplication(App, {
    providers: [
      MessageService,
      ConfirmationService,
      provideBrowserGlobalErrorListeners(),
      provideRouter(),
      provideMonacoEditor(),
      provideHttpClient(
        withInterceptors([
          (req, next) => {
            return next(
              req.clone({
                // 携带cookies session信息
                withCredentials: true,
              }),
            );
          },
        ]),
      ),
      providePrimeNG({
        ripple: true,
        theme: {
          preset: theme,
          options: {
            darkModeSelector: '.dark',
          },
        },
      }),
      provideModules(),
    ],
  });
}
