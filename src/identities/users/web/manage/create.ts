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
import { InputTextModule } from 'primeng/inputtext';

import { ComponentBase, FormsService } from '@/generals/web/index.js';

import { UserCreateDto } from '../../index.ts';

type UserCreateView = UserCreateDto & {
  name: string;
};

function defaultValue(): UserCreateView {
  return {
    name: '',
    avatar: '',
    email: '',
    desc: {},
    verified: false,
  };
}

@Component({
  imports: [
    FormField,
    FormRoot,
    DialogModule,
    FloatLabelModule,
    InputTextModule,
    ButtonModule,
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

  protected readonly entity = signal<UserCreateView>(defaultValue());

  submit = input.required<(dto: UserCreateView) => Promise<void>>();

  protected readonly form = form(
    this.entity,
    (path) => {
      required(path.email, { message: $localize`必须输入邮箱。` });
      required(path.name, { message: $localize`必须输入名称。` });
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
            this.success($localize`成功创建用户 [${entity.name}:user:]`);
            this.visible = false;
            this.refresh();
          } catch (err) {
            this.handle(err);
          }
        },
        // A rejected submit should show the messages under the fields.
        onInvalid: (field) => field().markAsTouched(),
      },
    },
  );
}
