import { HttpErrorResponse } from '@angular/common/http';
import { ChangeDetectorRef, inject } from '@angular/core';
import { Confirmation, ConfirmationService, MessageService } from 'primeng/api';
import format from 'string-format';

export abstract class ComponentBase {
  protected readonly toast = inject(MessageService);
  protected readonly confirmation = inject(ConfirmationService);
  protected readonly cdr = inject(ChangeDetectorRef);
  protected readonly errors: Record<string, string> = {};

  error(errors: Record<string, string>) {
    for (const [key, value] of Object.entries(errors)) {
      this.errors[key] = value;
    }
  }

  refresh() {
    this.cdr.markForCheck();
  }

  confirm(message: string, config?: Partial<Confirmation>): Promise<boolean> {
    return new Promise((resolve) => {
      this.confirmation.confirm({
        message,
        header: $localize`确认`,
        rejectButtonProps: {
          label: $localize`:@@default.cancel:取消`,
          severity: 'secondary',
          outlined: true,
        },
        acceptButtonProps: {
          label: $localize`:@@default.save:确认`,
        },
        accept: () => {
          resolve(true);
        },
        reject: () => {
          resolve(false);
        },
        ...(config ?? {}),
      });
    });
  }

  success(detail: string, summary?: string) {
    this.toast.add({
      summary,
      detail,
      severity: 'success',
    });
  }

  handle(err: unknown) {
    console.error(err);
    let detail: string | undefined;
    if (typeof err === 'string') {
      detail = err;
    } else {
      const error = err instanceof HttpErrorResponse ? err.error : err;
      if (localizable(error)) {
        const template = this.errors[error.code];
        detail = format(template, error.data ?? {});
      } else if ('message' in error && typeof error.message === 'string') {
        detail = error.message;
      } else {
        detail = $localize`未知的错误`;
      }
    }

    this.toast.add({
      severity: 'error',
      summary: $localize`:@@default.error:错误`,
      detail,
    });
  }
}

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
