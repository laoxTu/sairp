import { Component, inject, OnInit, signal, viewChild } from '@angular/core';
import { form, FormField, FormRoot } from '@angular/forms/signals';
import { MenuItem } from 'primeng/api';
import { AvatarModule } from 'primeng/avatar';
import { ButtonModule } from 'primeng/button';
import { ContextMenu, ContextMenuModule } from 'primeng/contextmenu';
import { InputGroupModule } from 'primeng/inputgroup';
import { InputGroupAddonModule } from 'primeng/inputgroupaddon';
import { InputTextModule } from 'primeng/inputtext';
import { PaginatorModule } from 'primeng/paginator';

import { ComponentBase, Pagination } from '@/generals/web/components.js';
import {
  RoleListDto,
  UserCreateDto,
  UserListDto,
  UserRequestDto,
  UserUpdateDto,
} from '@g/dtos.js';
import { RoleProxy, UserProxy } from '@g/web/proxy.js';

import { UserService } from '../service.js';

import { UserCreateComponent } from './create.js';
import { UserUpdateComponent } from './update.js';

type UserRequestView = Omit<UserRequestDto, 'skip' | 'count'> & {
  filter: string;
};

function defaultRequest(): UserRequestView {
  return {
    filter: '',
  };
}

@Component({
  imports: [
    AvatarModule,
    PaginatorModule,
    InputGroupModule,
    InputGroupAddonModule,
    InputTextModule,
    FormField,
    FormRoot,
    ButtonModule,
    ContextMenuModule,
    UserCreateComponent,
    UserUpdateComponent,
  ],
  selector: 'sign-up',
  host: {
    class: 'self-center flex-1 flex flex-col w-full gap-8 p-3',
  },
  styleUrls: ['./page.css'],
  templateUrl: './page.html',
})
export class UserManagePage extends ComponentBase implements OnInit {
  protected readonly colcount = 5;
  protected readonly proxy = inject(UserProxy);
  protected readonly roleProxy = inject(RoleProxy);
  protected readonly users = inject(UserService);
  protected readonly list = new Pagination<UserListDto, UserRequestDto>(
    this,
    (request) => this.proxy.list(request),
    {
      count: this.colcount * 5,
      skip: 0,
    },
  );
  roles: RoleListDto[] = [];

  protected contextmenu = viewChild<ContextMenu>('ucm');
  protected updateComponent = viewChild(UserUpdateComponent);
  protected menus: MenuItem[] = [];

  async ngOnInit() {
    try {
      const roles = await this.roleProxy.list({ count: 1000, skip: 0 });
      this.roles = roles.items;
    } catch (error) {
      await this.handle(error);
    }
  }

  onContextMenu(event: Event, user: UserListDto) {
    this.menus = [
      {
        label: $localize`:@@update:更新`,
        icon: 'pi pi-pen-to-square',
        command: () => this.prepareUpdate(user),
      },
      {
        label: $localize`:@@delete:删除`,
        icon: 'pi pi-trash',
        linkClass: 'text-red-500! dark:text-red-400!',
        iconClass: 'text-red-500! dark:text-red-400!',
        command: () => this.delete(user),
      },
    ];
    this.contextmenu()!.show(event);
  }

  protected readonly request = signal<UserRequestView>(defaultRequest());

  protected readonly form = form(this.request, () => {}, {
    submission: {
      action: async (field) => {
        this.list.update(field().value());
      },
      // A rejected submit should show the messages under the fields.
      onInvalid: (field) => field().markAsTouched(),
    },
  });

  protected create = async (user: UserCreateDto) => {
    await this.proxy.create(user);
    this.list.update({});
  };

  protected async prepareUpdate(dto: UserListDto) {
    try {
      const user = await this.proxy.get(dto.id);
      this.updateComponent()?.open(dto.id, user);
    } catch (err) {
      await this.handle(err);
    }
  }

  protected update = async (id: string, user: UserUpdateDto) => {
    await this.proxy.update(id, user);
    this.list.update({});
  };

  protected delete = async (user: UserListDto) => {
    try {
      if (
        await this.message.confirm(
          $localize`:@@info-delete_confirm-1:确定要删除${$localize`:@@user-1:用户[${user.name}:user:]`}:item:吗？`,
          {
            icon: 'pi pi-trash',
          },
        )
      ) {
        await this.proxy.delete(user.id);
        this.list.update({});
        await this.message.success(
          $localize`:@@info-delete_success-1:已成功删除${$localize`:@@user-1:用户[${user.name}:user:]`}:item:`,
        );
      }
    } catch (err) {
      await this.handle(err);
    }
  };
}
