import { Component, inject, OnInit, signal } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { MegaMenuItem } from 'primeng/api';

import { UserMenuComponent } from '@/identities/users/web/components/user-menu.js';

import { ComponentBase } from '../components.js';

import { MenuProvider } from './provider.js';

@Component({
  imports: [RouterOutlet, UserMenuComponent],
  selector: 'main-layout',
  host: { class: 'app' },
  templateUrl: './main-layout.html',
  styleUrl: './main-layout.css',
})
export class MainLayout extends ComponentBase implements OnInit {
  protected readonly menu = inject(MenuProvider);
  protected readonly menus = signal<MegaMenuItem[]>([]);

  async ngOnInit() {
    await this.loading();
  }

  async loading() {
    try {
      this.menus.set(await this.menu.generateMainMenus());
    } catch (error) {
      await this.handle(error);
    }
  }
}
