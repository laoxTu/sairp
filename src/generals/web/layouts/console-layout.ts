import { Component, inject, OnInit, signal } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { MegaMenuItem } from 'primeng/api';

import { UserMenuComponent } from '@/identities/users/web/components/user-menu.js';

import { ComponentBase } from '../components.js';

import { MenuProvider } from './provider.js';

@Component({
  imports: [RouterOutlet, UserMenuComponent],
  selector: 'console-layout',
  host: {
    class: 'app',
  },
  templateUrl: './console-layout.html',
  styleUrl: './console-layout.css',
})
export class ConsoleLayout extends ComponentBase implements OnInit {
  protected readonly menu = inject(MenuProvider);
  protected readonly menus = signal<MegaMenuItem[]>([]);

  async ngOnInit() {
    await this.loading();
  }

  async loading() {
    try {
      this.menus.set(await this.menu.generateConsoleMenus());
    } catch (error) {
      await this.handle(error);
    }
  }
}
