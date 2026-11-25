import { ChangeDetectorRef, inject } from '@angular/core';
import { MessageService } from 'primeng/api';

export abstract class ComponentBase {
  protected readonly toast = inject(MessageService);
  protected readonly cdr = inject(ChangeDetectorRef);

  refresh() {
    this.cdr.markForCheck();
  }

  handle(err: unknown) {
    let detail: string | undefined;
    if (typeof err === 'string') detail = err;
    else if (err instanceof Error) detail = err.message;
    else detail = $localize`未知的错误`;

    this.toast.add({
      severity: 'error',
      summary: $localize`:@@default.error:错误`,
      detail,
    });
  }
}
