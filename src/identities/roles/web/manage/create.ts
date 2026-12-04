import { Component, inject, input, signal } from '@angular/core';
import {
  form,
  FormField,
  FormRoot,
  pattern,
  required,
} from '@angular/forms/signals';
import { ButtonModule } from 'primeng/button';
import { DialogModule } from 'primeng/dialog';
import { FloatLabelModule } from 'primeng/floatlabel';
import { InputTextModule } from 'primeng/inputtext';

import { ComponentBase, FormsService } from '@/generals/web/components.js';

import { RoleCreateDto } from '../../dto.js';

function defaultValue(): RoleCreateDto {
  return {
    desc: {},
    code: '',
    name: '',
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
  selector: 'role-create',
  templateUrl: `./create.html`,
})
export class RoleCreateComponent extends ComponentBase {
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

  protected readonly entity = signal<RoleCreateDto>(defaultValue());

  submit = input.required<(dto: RoleCreateDto) => Promise<void>>();

  protected readonly form = form(
    this.entity,
    (path) => {
      required(path.code, { message: $localize`必须输入编码。` });
      required(path.name, { message: $localize`必须输入名称。` });
      pattern(path.code, /^[a-zA-Z0-9_]+$/, {
        message: $localize`编码只能包含字母、数字和下划线。`,
      });
    },
    {
      submission: {
        action: async (field) => {
          try {
            const entity = field().value();
            await this.submit()(entity);
            await this.message.success(
              $localize`成功创建角色 [${entity.name}:role:]`,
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
