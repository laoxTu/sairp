import { Component } from '@angular/core';
import { RouterOutlet } from '@angular/router';

import { LogoComponent } from '../index.ts';

@Component({
  imports: [RouterOutlet, LogoComponent],
  selector: 'app',
  templateUrl: './comp.html',
})
export class SignLayout {}
