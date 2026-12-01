import { Component, input, model, signal, viewChild } from '@angular/core';
import { form, FormField, FormRoot } from '@angular/forms/signals';
import { MenuItem } from 'primeng/api';
import { ButtonModule } from 'primeng/button';
import { ContextMenu, ContextMenuModule } from 'primeng/contextmenu';
import { InputGroupModule } from 'primeng/inputgroup';
import { InputGroupAddonModule } from 'primeng/inputgroupaddon';
import { InputTextModule } from 'primeng/inputtext';
import { ScrollerModule } from 'primeng/scroller';

import { ComponentBase, Virtualization } from '@/generals/web/index.js';

import { RoleDto, RoleRequestDto } from '../../dto.ts';

type RoleRequestView = Omit<RoleRequestDto, 'skip' | 'count'> & {
  filter: string;
};

function defaultRequest(): RoleRequestView {
  return {
    filter: '',
  };
}
@Component({
  imports: [
    InputGroupModule,
    InputGroupAddonModule,
    InputTextModule,
    FormField,
    FormRoot,
    ButtonModule,
    ScrollerModule,
    ContextMenuModule,
  ],
  selector: 'role-list',
  templateUrl: `./list.html`,
  host: {
    class: `size-full flex flex-col gap-2`,
  },
})
export class RoleListComponent extends ComponentBase {
  virtualization = input.required<Virtualization<RoleDto, RoleRequestDto>>();
  delete = input.required<(dto: RoleDto) => Promise<void>>();
  select = model<RoleDto>();

  rolecontext = viewChild<ContextMenu>('rcm');
  contextrole: RoleDto | null = null;
  items: MenuItem[] = [
    {
      label: $localize`删除`,
      icon: 'pi pi-trash',
      command: () => {
        const role = this.contextrole;
        if (role) {
          void this.handleDelete(role);
        }
      },
    },
  ];
  onContextMenu(event: Event, role: RoleDto) {
    this.contextrole = role;
    this.rolecontext()!.show(event);
  }
  async handleDelete(role: RoleDto) {
    try {
      if (
        await this.confirm(
          $localize`确定要删除角色 [${role.name}:roleName:] 吗？`,
          {
            icon: 'pi pi-trash',
          },
        )
      ) {
        await this.delete()(role);
        if (this.select()?.id === role.id) this.select.set(undefined);
        this.success($localize`角色 [${role.name}:roleName:] 已删除。`);
      }
    } catch (err) {
      this.handle(err);
    }
  }

  protected readonly request = signal<RoleRequestView>(defaultRequest());

  protected readonly form = form(this.request, () => {}, {
    submission: {
      action: async (field) => {
        this.virtualization().update(field().value());
      },
      // A rejected submit should show the messages under the fields.
      onInvalid: (field) => field().markAsTouched(),
    },
  });
}
