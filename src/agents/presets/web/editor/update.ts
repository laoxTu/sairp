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
import { PresetDto, PresetUpdateDto } from '@g/dtos.js';

interface PresetUpdateView {
  code: string;
  tags: string[];
}

function defaultValue(): PresetUpdateView {
  return {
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
  selector: 'preset-update',
  templateUrl: `./update.html`,
})
export class PresetUpdateComponent extends ComponentBase {
  protected readonly forms = inject(FormsService);
  protected readonly entity = signal<PresetUpdateView>(defaultValue());
  protected id = '';
  protected visible = signal(false);

  open(id: string, entity: PresetDto) {
    this.id = id;
    this.visible.set(true);
    this.entity.set({
      code: entity.code,
      tags: entity.tags,
    });
  }
  hide() {
    this.visible.set(false);
  }

  submit =
    input.required<(id: string, dto: PresetUpdateDto) => Promise<void>>();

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
            await this.submit()(this.id, { ...entity });
            await this.message.success(
              $localize`:@@info-update_success-1:成功更新${$localize`:@@preset-1:预设[${entity.code}:preset:]`}:item:`,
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
