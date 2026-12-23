import { Component, inject, input, signal } from '@angular/core';
import {
  email,
  form,
  FormField,
  FormRoot,
  required,
} from '@angular/forms/signals';
import { ButtonModule } from 'primeng/button';
import { DialogModule } from 'primeng/dialog';
import { FloatLabelModule } from 'primeng/floatlabel';
import { IconFieldModule } from 'primeng/iconfield';
import { InputIconModule } from 'primeng/inputicon';
import { InputPasswordModule } from 'primeng/inputpassword';
import { InputTextModule } from 'primeng/inputtext';
import { ProgressBarModule } from 'primeng/progressbar';
import { TagModule } from 'primeng/tag';

import { ComponentBase, FormsService } from '@/generals/web/components.js';
import { UserCreateDto } from '@g/dtos.js';

type UserCreateView = UserCreateDto & {
  name: string;
};

function defaultValue(): UserCreateView {
  return {
    name: '',
    avatar: '',
    email: '',
    password: '',
    desc: {},
    verified: false,
    lock: false,
  };
}

@Component({
  imports: [
    FormField,
    FormRoot,
    DialogModule,
    FloatLabelModule,
    IconFieldModule,
    InputTextModule,
    InputPasswordModule,
    InputIconModule,
    TagModule,
    ButtonModule,
    ProgressBarModule,
  ],
  selector: 'user-create',
  templateUrl: `./create.html`,
})
export class UserCreateComponent extends ComponentBase {
  protected readonly forms = inject(FormsService);
  protected readonly _visible = signal(false);
  get visible() {
    return this._visible();
  }
  set visible(visible: boolean) {
    if (visible) {
      this.entity.set(defaultValue());
      this.form().reset();
    }
    this._visible.set(visible);
  }
  mask = true;

  readonly i18n = (() => {
    const item = $localize`:@@user:用户`;
    return {
      title: $localize`:@@new-1:新建${item}:item:`,
    };
  })();

  protected readonly entity = signal<UserCreateView>(defaultValue());

  submit = input.required<(dto: UserCreateView) => Promise<void>>();

  protected readonly form = form(
    this.entity,
    (path) => {
      required(path.email, {
        message: $localize`:@@warn-email_required:必须输入邮箱。`,
      });
      required(path.name, {
        message: $localize`:@@warn-name_required:必须输入名称。`,
      });
      required(path.password, {
        message: $localize`:@@warn-password_required:必须输入密码。`,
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
            await this.submit()(entity);
            await this.message.success(
              $localize`:@@info-create_success-1:成功创建${$localize`:@@user-1:用户[${entity.name}:user:]`}:item:`,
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
