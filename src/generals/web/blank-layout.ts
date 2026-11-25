import { Component } from '@angular/core';
import { RouterOutlet } from '@angular/router';

@Component({
  imports: [RouterOutlet],
  selector: 'app',
  template: `<router-outlet />`,
})
export class BlankLayout {}
