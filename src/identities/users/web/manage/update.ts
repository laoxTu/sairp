import { Component, inject, input, signal } from '@angular/core';
import {
  email,
  form,
  FormField,
  FormRoot,
  required,
} from '@angular/forms/signals';
import { ButtonModule } from 'primeng/button';
import { CheckboxModule } from 'primeng/checkbox';
import { DialogModule } from 'primeng/dialog';
import { FloatLabelModule } from 'primeng/floatlabel';
import { IconFieldModule } from 'primeng/iconfield';
import { InputIconModule } from 'primeng/inputicon';
import { InputPasswordModule } from 'primeng/inputpassword';
import { InputTextModule } from 'primeng/inputtext';
import { LabelModule } from 'primeng/label';
import { ProgressBarModule } from 'primeng/progressbar';
import { TabsModule } from 'primeng/tabs';
import { TagModule } from 'primeng/tag';

import { ComponentBase, FormsService } from '@/generals/web/components.js';
import { RoleListDto, UserDto, UserUpdateDto } from '@g/dtos.js';

type UserUpdateView = Omit<UserUpdateDto, 'name' | 'roles' | 'password'> & {
  name: string;
  roles: Set<string>;
  password: string;
};

function defaultValue(): UserUpdateView {
  return {
    verified: false,
    lock: false,
    name: '',
    avatar: '',
    password: '',
    email: '',
    roles: new Set(),
  };
}

@Component({
  imports: [
    FormField,
    FormRoot,
    DialogModule,
    TabsModule,
    LabelModule,
    FloatLabelModule,
    IconFieldModule,
    InputTextModule,
    InputPasswordModule,
    InputIconModule,
    CheckboxModule,
    TagModule,
    ButtonModule,
    ProgressBarModule,
  ],
  selector: 'user-update',
  templateUrl: `./update.html`,
})
export class UserUpdateComponent extends ComponentBase {
  roles = input.required<RoleListDto[]>();

  protected readonly forms = inject(FormsService);
  protected readonly _visible = signal(false);
  protected readonly entity = signal<UserUpdateView>(defaultValue());
  protected mask = true;
  protected id = '';

  get visible() {
    return this._visible();
  }
  set visible(visible: boolean) {
    this._visible.set(visible);
  }

  open(id: string, entity: UserDto) {
    this.id = id;
    this.visible = true;
    this.entity.set({
      email: entity.email,
      name: entity.name ?? '',
      avatar: entity.avatar,
      password: '',
      verified: entity.verified,
      lock: entity.lock,
      roles: new Set(entity.roles?.map((u) => u.id) ?? []),
    });
  }

  submit = input.required<(id: string, dto: UserUpdateDto) => Promise<void>>();
  selectRole(role: RoleListDto) {
    this.entity.update((c) => {
      const roles = new Set(c.roles);
      if (roles.has(role.id)) {
        roles.delete(role.id);
      } else {
        roles.add(role.id);
      }
      return {
        ...c,
        roles,
      };
    });
  }

  protected readonly form = form(
    this.entity,
    (path) => {
      required(path.email, {
        message: $localize`:@@warn-email_required:必须输入邮箱。`,
      });
      required(path.name, {
        message: $localize`:@@warn-name_required:必须输入名称。`,
      });
      email(path.email, {
        message: $localize`:@@warn-email_invalid:邮箱格式不正确。`,
      });
    },
    {
      submission: {
        action: async (field) => {
          try {
            const entity = field().value();
            await this.submit()(this.id, {
              ...entity,
              roles: [...entity.roles],
            });
            await this.message.success(
              $localize`:@@info-update_success-1:成功更新${$localize`:@@user-1:用户[${entity.name}:user:]`}:item:`,
            );
            this.visible = false;
          } catch (err) {
            await this.handle(err);
          }
        },
        // A rejected submit should show the messages under the fields.
        onInvalid: (field) => field().markAsTouched(),
      },
    },
  );
}
