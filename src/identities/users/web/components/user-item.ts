import {
  Component,
  inject,
  input,
  OnInit,
  output,
  signal,
} from '@angular/core';
import { MenuItem } from 'primeng/api';
import { AvatarModule, AvatarSize } from 'primeng/avatar';
import { BadgeModule } from 'primeng/badge';
import { ButtonModule } from 'primeng/button';
import { MenuModule } from 'primeng/menu';
import { RippleModule } from 'primeng/ripple';

import { ComponentBase } from '@/generals/web/components.js';
import { AuthService } from '@/identities/auth/web/index.js';
import { PersonalProvider } from '@/identities/users/web/personal/provider.js';

import { UserService } from '../service.js';

@Component({
  imports: [MenuModule, AvatarModule, BadgeModule, RippleModule, ButtonModule],
  selector: 'user-item',
  templateUrl: './user-item.html',
  styleUrls: ['./user-item.css'],
})
export class UserItemComponent extends ComponentBase implements OnInit {
  readonly auth = inject(AuthService);
  readonly users = inject(UserService);
  readonly load = output();
  readonly provider = inject(PersonalProvider);
  readonly size = input<AvatarSize>('normal');
  readonly userMenus = signal<MenuItem[]>([]);
  get currentUser() {
    return this.auth.currentUser;
  }

  async ngOnInit() {
    try {
      this.userMenus.set(await this.provider.generateMenus());
    } catch (error) {
      await this.handle(error);
    }
  }

  async signOut() {
    await this.auth.signOut();
    this.load.emit();
  }
}
