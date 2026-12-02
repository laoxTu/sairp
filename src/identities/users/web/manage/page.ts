import { Component, inject, signal, viewChild } from '@angular/core';
import { form, FormField, FormRoot } from '@angular/forms/signals';
import { MenuItem } from 'primeng/api';
import { AvatarModule } from 'primeng/avatar';
import { ButtonModule } from 'primeng/button';
import { ContextMenu, ContextMenuModule } from 'primeng/contextmenu';
import { InputGroupModule } from 'primeng/inputgroup';
import { InputGroupAddonModule } from 'primeng/inputgroupaddon';
import { InputTextModule } from 'primeng/inputtext';
import { PaginatorModule } from 'primeng/paginator';

import { ComponentBase, Pagination } from '@/generals/web/index.js';
import { RoleListDto } from '@/identities/roles/dto.js';
import { RoleProxy } from '@/identities/roles/web/index.js';

import {
  UserCreateDto,
  UserListDto,
  UserRequestDto,
  UserUpdateDto,
} from '../../dto.ts';
import { UsersService } from '../index.ts';
import { UserProxy } from '../proxy.ts';

import { UserCreateComponent } from './create.ts';
import { UserUpdateComponent } from './update.ts';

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
  selector: 'main',
  host: {
    class: 'self-center flex-1 flex flex-col w-full max-w-360 gap-8 p-3',
  },
  templateUrl: './page.html',
})
export class UserManagePage extends ComponentBase {
  protected readonly colcount = 5;
  protected readonly proxy = inject(UserProxy);
  protected readonly roleProxy = inject(RoleProxy);
  protected readonly users = inject(UsersService);
  protected readonly list = new Pagination<UserListDto, UserRequestDto>(
    this,
    (request) => this.proxy.list(request),
    {
      count: this.colcount * 5,
      skip: 0,
    },
  );
  roles!: RoleListDto[];

  protected contextmenu = viewChild<ContextMenu>('ucm');
  protected updateComponent = viewChild(UserUpdateComponent);
  protected menus: MenuItem[] = [];

  onContextMenu(event: Event, user: UserListDto) {
    this.menus = [
      {
        label: $localize`更新`,
        icon: 'pi pi-pen-to-square',
        command: () => void this.prepareUpdate(user),
      },
      {
        label: $localize`删除`,
        icon: 'pi pi-trash',
        linkClass: 'text-red-500! dark:text-red-400!',
        iconClass: 'text-red-500! dark:text-red-400!',
        command: () => void this.delete(user),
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
      this.handle(err);
    }
  }

  protected update = async (id: string, user: UserUpdateDto) => {
    await this.proxy.update(id, user);
    this.list.update({});
  };

  protected delete = async (user: UserListDto) => {
    try {
      if (
        await this.confirm(
          $localize`确定要删除用户 [${user.name}:user:] 吗？`,
          {
            icon: 'pi pi-trash',
          },
        )
      ) {
        await this.proxy.delete(user.id);
        this.list.update({});
        this.success($localize`用户 [${user.name}:user:] 已删除。`);
      }
    } catch (err) {
      this.handle(err);
    }
  };
  ngOnInit() {
    void (async () => {
      const roles = await this.roleProxy.list({ count: 1000, skip: 0 });
      this.roles = roles.items;
    })();
  }
}
