import { Component } from '@angular/core';
import { AvatarModule } from 'primeng/avatar';
import { MegaMenuModule } from 'primeng/megamenu';

import { ComponentBase } from '@web/components/index.js';

import { MenuComponent } from '../menus/comp.ts';

@Component({
  imports: [MegaMenuModule, AvatarModule, MenuComponent],
  selector: 'app',
  templateUrl: './page.html',
})
export class HomePage extends ComponentBase {}
