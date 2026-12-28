import { HttpErrorResponse } from '@angular/common/http';
import { inject } from '@angular/core';
import { Confirmation, ConfirmationService, MessageService } from 'primeng/api';

import { text } from '@/generals/utils.js';
import * as i18n from '@/generated/web/i18n.js';
import { generals } from '@/generated/web/i18n.js';

export abstract class ServiceBase {
  protected readonly i18n = i18n;
  protected readonly toast = inject(MessageService);
  protected readonly confirmation = inject(ConfirmationService);
  protected readonly errors: Record<string, string> = {};

  error(errors: Record<string, string>) {
    for (const [key, value] of Object.entries(errors)) {
      this.errors[key] = value;
    }
  }

  readonly message = {
    warn: async (detail: string, summary?: string) => {
      this.toast.add({
        severity: 'warn',
        summary: summary ?? generals.dict.warn,
        detail,
      });
    },
    error: async (detail: string, summary?: string) => {
      this.toast.add({
        severity: 'error',
        summary: summary ?? generals.dict.error,
        detail,
      });
    },
    success: async (detail: string, summary?: string) => {
      this.toast.add({
        severity: 'success',
        summary,
        detail,
      });
    },
    confirm: (message: string, config?: Partial<Confirmation>) => {
      return new Promise((resolve) => {
        this.confirmation.confirm({
          message,
          header: generals.dict.ensure,
          rejectButtonProps: {
            label: generals.dict.cancel,
            severity: 'secondary',
            outlined: true,
          },
          acceptButtonProps: {
            label: generals.dict.ensure,
          },
          accept: () => {
            resolve(true);
          },
          reject: () => {
            resolve(false);
          },
          ...config,
        });
      });
    },
  } as const;

  async handle(err: unknown) {
    console.error(err);
    let detail: string | undefined;
    if (typeof err === 'string') {
      detail = err;
    } else {
      const error = err instanceof HttpErrorResponse ? err.error : err;
      if (localizable(error)) {
        const template = this.errors[error.code];
        detail = text.format(template, error.data ?? {});
      } else if ('message' in error && typeof error.message === 'string') {
        detail = error.message;
      } else {
        detail = generals.error.unknownError;
      }
    }

    await this.message.error(detail ?? '', generals.dict.error);
  }
}

export abstract class ComponentBase extends ServiceBase {}

function localizable(err: unknown) {
  return (
    err &&
    typeof err === 'object' &&
    'message' in err &&
    typeof err.message === 'string' &&
    'code' in err &&
    typeof err.code === 'string' &&
    (!('data' in err) || typeof err.data === 'object')
  );
}
