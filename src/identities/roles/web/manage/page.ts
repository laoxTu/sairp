import { Component, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ButtonModule } from 'primeng/button';
import { CardModule } from 'primeng/card';
import { ListboxModule } from 'primeng/listbox';
import { ScrollerModule } from 'primeng/scroller';

import { ComponentBase, Virtualization } from '@/generals/web/index.js';

import { RoleDto, RoleRequestDto } from '../../dto.ts';
import { RoleApi } from '../api.ts';

@Component({
  imports: [
    ListboxModule,
    ButtonModule,
    FormsModule,
    ScrollerModule,
    CardModule,
  ],
  selector: 'main',
  host: {
    class: 'flex-1',
  },
  templateUrl: './page.html',
  styleUrl: './page.css',
})
export class RoleManagePage extends ComponentBase {
  protected readonly roleApi = inject(RoleApi);
  protected readonly roles = new Virtualization<RoleDto, RoleRequestDto>(
    this,
    (request) => this.roleApi.list(request),
  );

  protected selectedRole: string | null = null;
  protected readonly currentRole = signal<RoleDto | null>(null);

  protected filter(filter?: string) {
    this.roles.update({ filter });
  }

  ngOnInit() {
    void this.roles.load();
  }
}
