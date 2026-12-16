import { Component, computed, input } from '@angular/core';
import { ButtonModule } from 'primeng/button';

import { ComponentBase } from '@/generals/web/components.js';
import { SpaceEditorMember } from '@/spaces/web/editors/types.js';

@Component({
  selector: 'editor-button',
  template: `<button pButton iconOnly (click)="onClick()">
    <span class="relative">
      <i class="pi pi-file-edit"></i>
      <i class="absolute pi pi-slash" [class.hidden]="exists()"></i>
    </span>
  </button>`,
  styles: `
    :host {
      display: contents;
    }
  `,
  imports: [ButtonModule],
})
export class SpaceEditorButtonComponent extends ComponentBase {
  readonly member = input.required<SpaceEditorMember>();
  readonly key = input.required<string>();

  readonly exists = computed(() => {
    const views = this.member().views;
    const key = this.key();
    const exist = views.find((u) => u.key === key);
    return !exist;
  });

  async onClick() {
    if (this.exists()) {
      this.member().delete(this.key());
    } else {
      await this.member().create(this.key());
    }
  }
}
