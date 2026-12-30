import { Component, inject, OnInit, signal } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { MegaMenuItem } from 'primeng/api';

import { ComponentBase } from '@/generals/web/components/base.js';
import { UserMenuComponent } from '@/identities/users/web/components/user-menu.js';

import { PersonalProvider } from './provider.js';

@Component({
  imports: [RouterOutlet, UserMenuComponent],
  selector: 'personal-layout',
  host: {
    class: 'app',
  },
  templateUrl: './layout.html',
  styleUrl: './layout.css',
})
export class PersonalLayout extends ComponentBase implements OnInit {
  readonly provider = inject(PersonalProvider);
  readonly menus = signal<MegaMenuItem[]>([]);

  ngOnInit() {
    void this.loading();
  }

  async loading() {
    try {
      this.menus.set(await this.provider.generateInfos());
    } catch (error) {
      await this.handle(error);
    }
  }
}
