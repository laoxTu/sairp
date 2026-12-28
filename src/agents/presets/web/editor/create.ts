import { Component, inject, input, signal } from '@angular/core';
import { form, FormField, FormRoot } from '@angular/forms/signals';
import { ButtonModule } from 'primeng/button';
import { DialogModule } from 'primeng/dialog';
import { FloatLabelModule } from 'primeng/floatlabel';
import { InputTagsModule } from 'primeng/inputtags';
import { InputTextModule } from 'primeng/inputtext';

import { ComponentBase, FormsService } from '@/generals/web/components.js';
import { forms } from '@/generals/web/utils.js';
import { generals, presets } from '@/generated/web/i18n.js';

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

  show() {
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
      forms.validate.required(path.code, generals.dict.code);
      forms.validate.code(path.code);
    },
    {
      submission: {
        action: async (field) => {
          try {
            const entity = field().value();
            await this.submit()(entity);
            await this.message.success(
              generals.success.create(presets.code(entity)),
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
