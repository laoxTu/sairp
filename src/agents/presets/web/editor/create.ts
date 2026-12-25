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
import { InputTagsModule } from 'primeng/inputtags';
import { InputTextModule } from 'primeng/inputtext';

import { ComponentBase, FormsService } from '@/generals/web/components.js';

import { PresetCreateDto } from '../../dto.js';

function defaultValue(): PresetCreateDto {
  return {
    desc: {},
    code: '',
    tags: [],
  };
}

@Component({
  imports: [
    FormField,
    FormRoot,
    DialogModule,
    FloatLabelModule,
    InputTextModule,
    InputTagsModule,
    ButtonModule,
  ],
  selector: 'preset-create',
  templateUrl: `./create.html`,
})
export class PresetCreateComponent extends ComponentBase {
  protected readonly forms = inject(FormsService);
  submit = input.required<(dto: PresetCreateDto) => Promise<void>>();

  protected visible = signal(false);
  readonly i18n = (() => {
    const item = $localize`:@@preset:预设`;
    return {
      title: $localize`:@@new-1:新建${item}:item:`,
    };
  })();

  open() {
    this.entity.set(defaultValue());
    this.form().reset();
    this.visible.set(true);
  }

  hide() {
    this.visible.set(false);
  }

  protected readonly entity = signal<PresetCreateDto>(defaultValue());

  protected readonly form = form(
    this.entity,
    (path) => {
      required(path.code, {
        message: $localize`:@@warn-code_required:必须输入编码。`,
      });
      pattern(path.code, /^[a-zA-Z0-9_]+$/, {
        message: $localize`:@@warn-code_invalid:编码只能包含字母、数字和下划线。`,
      });
    },
    {
      submission: {
        action: async (field) => {
          try {
            const entity = field().value();
            await this.submit()(entity);
            await this.message.success(
              $localize`:@@info-create_success-1:成功创建${$localize`:@@preset-1:预设[${entity.code}:preset:]`}:item:`,
            );
            this.hide();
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
