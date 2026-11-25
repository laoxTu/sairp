/// <reference types="@angular/localize" />

import { registerLocaleData } from '@angular/common';
import { provideHttpClient, withInterceptors } from '@angular/common/http';
import zh from '@angular/common/locales/zh';
import { Component, provideBrowserGlobalErrorListeners } from '@angular/core';
import { bootstrapApplication } from '@angular/platform-browser';
import { RouterOutlet } from '@angular/router';
import { MessageService } from 'primeng/api';
import { providePrimeNG } from 'primeng/config';
import { ToastModule } from 'primeng/toast';

import { provideModules } from '@/generated/web/provides';

import { provideRouter } from './routes';
import { theme } from './theme';

registerLocaleData(zh);

@Component({
  imports: [RouterOutlet, ToastModule],
  selector: 'body',
  template: '<router-outlet /><p-toast />',
  providers: [MessageService],
})
export class App {}

bootstrapApplication(App, {
  providers: [
    provideBrowserGlobalErrorListeners(),
    provideRouter(),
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
      },
    }),
    provideModules(),
  ],
}).catch((err) => console.error(err));
