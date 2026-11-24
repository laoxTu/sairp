import { Component } from '@angular/core';

@Component({
  imports: [],
  selector: 'sairp-logo',
  host: {
    class: 'flex items-center gap-2',
  },
  template: `<img src="favicon.svg" alt="S-AIRP" class="size-8" />
    <span class="text-xl font-semibold"> S-AIRP </span>`,
})
export class LogoComponent {}
