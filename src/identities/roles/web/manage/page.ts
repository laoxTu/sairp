import { Component, inject, OnInit, signal, viewChild } from '@angular/core';
import { form, FormField, FormRoot } from '@angular/forms/signals';
import { MenuItem } from 'primeng/api';
import { ButtonModule } from 'primeng/button';
import { ContextMenu, ContextMenuModule } from 'primeng/contextmenu';
import { InputGroupModule } from 'primeng/inputgroup';
import { InputGroupAddonModule } from 'primeng/inputgroupaddon';
import { InputTextModule } from 'primeng/inputtext';
import { ScrollerModule } from 'primeng/scroller';

import { ComponentBase, Virtualization } from '@/generals/web/components.js';
import {
  RoleCreateDto,
  RoleListDto,
  RoleRequestDto,
  RoleUpdateDto,
} from '@g/dtos.js';
import { PermissionProvider } from '@g/web/providers.js';
import { RoleProxy } from '@g/web/proxy.js';
import { PermissionGroup } from '@g/web/types.js';

import { RoleCreateComponent } from './create.js';
import { RoleUpdateComponent } from './update.js';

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
    RoleCreateComponent,
    RoleUpdateComponent,
  ],
  selector: 'sign-in',
  host: {
    class: 'self-center flex-1 flex flex-col w-full gap-8 p-3',
  },
  templateUrl: './page.html',
})
export class RoleManagePage extends ComponentBase implements OnInit {
  protected readonly permissionProvider = inject(PermissionProvider);
  protected readonly proxy = inject(RoleProxy);
  protected readonly list = new Virtualization<RoleListDto, RoleRequestDto>(
    this,
    (request) => this.proxy.list(request),
  );

  protected permissions: Record<string, PermissionGroup> = null!;
  protected select = signal<RoleListDto | undefined>(undefined);
  protected contextmenu = viewChild<ContextMenu>('rcm');
  protected menus: MenuItem[] = [];

  async ngOnInit() {
    try {
      this.permissions = await this.permissionProvider.generate();
    } catch (error) {
      await this.handle(error);
    }
  }
  onContextMenu(event: Event, role: RoleListDto) {
    this.menus = [
      {
        label: $localize`删除`,
        icon: 'pi pi-trash',
        linkClass: 'text-red-500! dark:text-red-400!',
        iconClass: 'text-red-500! dark:text-red-400!',
        command: () => void this.delete(role),
      },
    ];
    this.contextmenu()!.show(event);
  }

  protected readonly request = signal<RoleRequestView>(defaultRequest());

  protected readonly form = form(this.request, () => {}, {
    submission: {
      action: async (field) => {
        this.list.update(field().value());
      },
      // A rejected submit should show the messages under the fields.
      onInvalid: (field) => field().markAsTouched(),
    },
  });

  protected create = async (role: RoleCreateDto) => {
    await this.proxy.create(role);
    this.list.update({});
  };

  protected update = async (id: string, role: RoleUpdateDto) => {
    await this.proxy.update(id, role);
    this.list.update({});
  };

  protected delete = async (role: RoleListDto) => {
    try {
      if (
        await this.message.confirm(
          $localize`确定要删除角色 [${role.name}:role:] 吗？`,
          {
            icon: 'pi pi-trash',
          },
        )
      ) {
        await this.proxy.delete(role.id);
        this.list.update({});
        if (this.select()?.id === role.id) this.select.set(undefined);
        await this.message.success(
          $localize`角色 [${role.name}:role:] 已删除。`,
        );
      }
    } catch (err) {
      await this.handle(err);
    }
  };
}
