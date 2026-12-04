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

  private _visible = false;
  get visible() {
    return this._visible;
  }
  set visible(visible: boolean) {
    if (visible) {
      this.entity.set(defaultValue());
      this.form().reset();
    }
    this._visible = visible;
  }
  mask = true;

  protected readonly entity = signal<UserCreateView>(defaultValue());

  submit = input.required<(dto: UserCreateView) => Promise<void>>();

  protected readonly form = form(
    this.entity,
    (path) => {
      required(path.email, { message: $localize`必须输入邮箱。` });
      required(path.name, { message: $localize`必须输入名称。` });
      required(path.password, { message: $localize`必须输入密码。` });
      email(path.email, {
        message: $localize`邮箱格式不正确。`,
      });
    },
    {
      submission: {
        action: async (field) => {
          try {
            const entity = field().value();
            await this.submit()(entity);
            await this.message.success(
              $localize`成功创建用户 [${entity.name}:user:]`,
            );
            this.visible = false;
            this.refresh();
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
