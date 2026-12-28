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
import { generals } from '@/generals/web/i18n.js';
import { forms } from '@/generals/web/utils.js';
import { users } from '@/generated/web/i18n.js';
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

const fc = forms.restrict<UserRequestDto>()(['filter'], {
  filter: '',
});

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
    (request) => this.proxy.list(request),
    {
      count: this.colcount * 5,
      skip: 0,
    },
  );
  roles: RoleListDto[] = [];

  protected readonly request = signal(fc.default());
  protected readonly contextmenu = viewChild<ContextMenu>('ucm');
  protected readonly updateRef = viewChild(UserUpdateComponent);
  protected readonly createRef = viewChild(UserCreateComponent);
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
        label: generals.dict.update,
        icon: 'pi pi-pen-to-square',
        command: () => this.prepareUpdate(user),
      },
      {
        label: generals.dict.delete,
        icon: 'pi pi-trash',
        linkClass: 'text-red-500! dark:text-red-400!',
        iconClass: 'text-red-500! dark:text-red-400!',
        command: () => this.delete(user),
      },
    ];
    this.contextmenu()!.show(event);
  }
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
      this.updateRef()?.show(dto.id, user);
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
        await this.message.confirm(generals.confirm.delete(users.name(user)), {
          icon: 'pi pi-trash',
        })
      ) {
        await this.proxy.delete(user.id);
        this.list.update({});
        await this.message.success(generals.success.delete(users.name(user)));
      }
    } catch (err) {
      await this.handle(err);
    }
  };
}
