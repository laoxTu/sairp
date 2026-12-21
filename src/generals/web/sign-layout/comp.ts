import { Component } from '@angular/core';
import { RouterOutlet } from '@angular/router';

import { LogoComponent } from '../components.js';

@Component({
  imports: [RouterOutlet, LogoComponent],
  selector: 'sign-layout',
  host: { class: 'app' },
  templateUrl: './comp.html',
})
export class SignLayout {}
