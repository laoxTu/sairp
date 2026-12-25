import { Component, inject, input, output, signal } from '@angular/core';
import { MenuItem } from 'primeng/api';
import { AvatarModule, AvatarSize } from 'primeng/avatar';
import { BadgeModule } from 'primeng/badge';
import { ButtonModule } from 'primeng/button';
import { MenuModule } from 'primeng/menu';
import { RippleModule } from 'primeng/ripple';

import { ComponentBase } from '@/generals/web/components.js';
import { AuthService } from '@/identities/auth/web/index.js';
import { UserService } from '@/identities/users/web/service.js';

@Component({
  imports: [MenuModule, AvatarModule, BadgeModule, RippleModule, ButtonModule],
  selector: 'user-item',
  templateUrl: './user-item.html',
  styleUrl: './user-item.css',
})
export class UserItemComponent extends ComponentBase {
  readonly auth = inject(AuthService);
  readonly users = inject(UserService);
  readonly load = output();
  readonly size = input<AvatarSize>('normal');
  // TODO 后续动态配置
  readonly userMenus = signal<MenuItem[]>([]);
  get currentUser() {
    return this.auth.currentUser;
  }

  async signOut() {
    await this.auth.signOut();
    this.load.emit();
  }
}
