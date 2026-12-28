import { Component, inject, input, signal } from '@angular/core';
import { form, FormField, FormRoot } from '@angular/forms/signals';
import { ButtonModule } from 'primeng/button';
import { DialogModule } from 'primeng/dialog';
import { FloatLabelModule } from 'primeng/floatlabel';
import { InputTagsModule } from 'primeng/inputtags';
import { InputTextModule } from 'primeng/inputtext';

import { presets } from '@/agents/presets/web/i18n.js';
import { ComponentBase, FormsService } from '@/generals/web/components.js';
import { generals } from '@/generals/web/i18n.js';
import { forms } from '@/generals/web/utils.js';
import { PresetDto, PresetUpdateDto } from '@g/dtos.js';

const fc = forms.restrict<PresetUpdateDto>()(['code', 'tags'], {
  code: '',
  tags: [],
});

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
  readonly forms = inject(FormsService);
  readonly entity = signal(fc.default());
  id = '';
  visible = signal(false);

  show(id: string, entity: PresetDto) {
    this.id = id;
    this.visible.set(true);
    this.entity.set(fc.mapAtob(entity));
  }
  hide() {
    this.visible.set(false);
  }

  submit =
    input.required<(id: string, dto: PresetUpdateDto) => Promise<void>>();

  readonly form = form(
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
            await this.submit()(this.id, fc.mapBtoa(entity));
            await this.message.success(
              generals.success.update(presets.code(entity)),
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
