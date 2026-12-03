import { Component } from '@angular/core';
import { RouterOutlet } from '@angular/router';

import { LogoComponent } from '../components.js';

@Component({
  imports: [RouterOutlet, LogoComponent],
  selector: 'app',
  templateUrl: './comp.html',
})
export class SignLayout {}
