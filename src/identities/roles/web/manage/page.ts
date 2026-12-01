import { Component, inject, signal, viewChild } from '@angular/core';

import { ComponentBase, Virtualization } from '@/generals/web/index.js';

import {
  RoleCreateDto,
  RoleDto,
  RoleRequestDto,
  RoleUpdateDto,
} from '../../dto.ts';
import { PermissionGroup, PermissionProvider } from '../index.ts';
import { RoleProxy } from '../proxy.ts';

import { RoleCreateComponent } from './create.ts';
import { RoleListComponent } from './list.ts';
import { RoleUpdateComponent } from './update.ts';

@Component({
  imports: [RoleListComponent, RoleCreateComponent, RoleUpdateComponent],
  selector: 'main',
  host: {
    class: 'flex-1',
  },
  templateUrl: './page.html',
})
export class RoleManagePage extends ComponentBase {
  protected readonly permissionProvider = inject(PermissionProvider);
  protected readonly proxy = inject(RoleProxy);
  protected readonly listview = viewChild(RoleListComponent);
  protected readonly roles = new Virtualization<RoleDto, RoleRequestDto>(
    this,
    (request) => this.proxy.list(request),
  );

  protected permissions: Record<string, PermissionGroup> = null!;
  protected select = signal<RoleDto | undefined>(undefined);

  protected create = async (role: RoleCreateDto) => {
    await this.proxy.create(role);
    this.roles.update({});
  };

  protected update = async (id: string, role: RoleUpdateDto) => {
    await this.proxy.update(id, role);
    this.roles.update({});
  };

  protected delete = async (role: RoleDto) => {
    await this.proxy.delete(role.id);
    this.roles.update({});
  };

  ngOnInit() {
    void (async () => {
      this.permissions = await this.permissionProvider.generate();
    })();
  }

  override refresh() {
    super.refresh();
    this.listview()?.refresh();
  }
}
