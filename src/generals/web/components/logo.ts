import { Component } from '@angular/core';

@Component({
  imports: [],
  selector: 'sairp-logo',
  host: {},
  template: `<a href="/" class="flex items-center gap-2">
    <div class="logo"></div>
    <div class="text-xl font-semibold"> S-AIRP</div>
  </a>`,
  styles: `
    .logo {
      width: 2rem;
      height: 2rem;
      background-color: currentColor;
      mask: url('/favicon.svg') center / contain no-repeat;
      -webkit-mask: url('/favicon.svg') center / contain no-repeat;
    }
  `,
})
export class LogoComponent {}
