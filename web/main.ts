/// <reference types="@angular/localize" />

import { registerLocaleData } from '@angular/common';
import { provideHttpClient, withInterceptors } from '@angular/common/http';
import zh from '@angular/common/locales/zh';
import { Component, provideBrowserGlobalErrorListeners } from '@angular/core';
import { bootstrapApplication } from '@angular/platform-browser';
import { provideRouter, RouterOutlet } from '@angular/router';
import { definePreset } from '@primeuix/themes';
import Theme from '@primeuix/themes/nora';
import { MessageService } from 'primeng/api';
import { providePrimeNG } from 'primeng/config';
import { ToastModule } from 'primeng/toast';

import { provideModules } from '@/generated/web/provides';
import routes from '@/generated/web/routes.js';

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
    provideRouter(routes),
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
      theme: {
        preset: definePreset(Theme, {
          primitive: {
            purple: {
              50: '#F4EDF5',
              100: '#E5D6E9',
              200: '#C9ADD3',
              300: '#A77EB8',
              400: '#87569C',
              500: '#6B3D80',
              600: '#552D69',
              700: '#422251',
              800: '#31193D',
              900: '#211128',
              950: '#130A19',
            },

            amber: {
              50: '#FFF9E8',
              100: '#FCECC0',
              200: '#F6D77E',
              300: '#EFC34E',
              400: '#E3AC24',
              500: '#C98B0B',
              600: '#A96E05',
              700: '#805207',
              800: '#5D3B0A',
              900: '#3D290B',
              950: '#241806',
            },
          },

          semantic: {
            primary: {
              50: '{purple.50}',
              100: '{purple.100}',
              200: '{purple.200}',
              300: '{purple.300}',
              400: '{purple.400}',
              500: '{purple.500}',
              600: '{purple.600}',
              700: '{purple.700}',
              800: '{purple.800}',
              900: '{purple.900}',
              950: '{purple.950}',

              color: '{primary.600}',
              contrastColor: '#FFFFFF',
              hoverColor: '{primary.700}',
              activeColor: '{primary.800}',
            },

            colorScheme: {
              light: {
                primary: {
                  color: '{primary.600}',
                  contrastColor: '#FFFFFF',
                  hoverColor: '{primary.700}',
                  activeColor: '{primary.800}',
                },

                highlight: {
                  background: '{primary.50}',
                  focusBackground: '{primary.100}',
                  color: '{primary.700}',
                  focusColor: '{primary.800}',
                },

                surface: {
                  0: '#FFFFFF',
                  50: '#FAF8FB',
                  100: '#F3EEF5',
                  200: '#E8DFEB',
                  300: '#D3C5D9',
                  400: '#B6A3BF',
                  500: '#93809C',
                  600: '#75627F',
                  700: '#57475F',
                  800: '#392D40',
                  900: '#261D2B',
                  950: '#130A19',
                },
              },

              dark: {
                primary: {
                  color: '{primary.400}',
                  contrastColor: '#130A19',
                  hoverColor: '{primary.300}',
                  activeColor: '{primary.200}',
                },

                highlight: {
                  background: 'rgba(135, 86, 156, 0.18)',
                  focusBackground: 'rgba(135, 86, 156, 0.28)',
                  color: '{primary.200}',
                  focusColor: '{primary.100}',
                },

                surface: {
                  0: '#FFFFFF',
                  50: '#F4EDF5',
                  100: '#E5D6E9',
                  200: '#C9ADD3',
                  300: '#A77EB8',
                  400: '#87569C',
                  500: '#6B3D80',
                  600: '#422251',
                  700: '#31193D',
                  800: '#211128',
                  900: '#19101F',
                  950: '#130A19',
                },
              },
            },
          },
        }),
      },
    }),
    provideModules(),
  ],
}).catch((err) => console.error(err));
