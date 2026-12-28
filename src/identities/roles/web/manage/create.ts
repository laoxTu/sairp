import { Component, inject, input, signal } from '@angular/core';
import { form, FormField, FormRoot } from '@angular/forms/signals';
import { ButtonModule } from 'primeng/button';
import { DialogModule } from 'primeng/dialog';
import { FloatLabelModule } from 'primeng/floatlabel';
import { InputTextModule } from 'primeng/inputtext';

import { ComponentBase, FormsService } from '@/generals/web/components.js';
import { forms } from '@/generals/web/utils.js';
import { generals, roles } from '@/generated/web/i18n.js';

import { RoleCreateDto } from '../../dto.js';

const fc = forms.restrict<RoleCreateDto>()(['code', 'name', 'desc'], {
  code: '',
  desc: {},
  name: '',
});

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
  readonly forms = inject(FormsService);
  readonly submit = input.required<(dto: RoleCreateDto) => Promise<void>>();
  readonly entity = signal(fc.default());

  visible = signal(false);

  hide() {
    this.visible.set(false);
  }

  show() {
    this.entity.set(fc.default());
    this.form().reset();
    this.visible.set(true);
  }

  readonly form = form(
    this.entity,
    (path) => {
      forms.validate.required(path.code, generals.dict.code);
      forms.validate.required(path.name, generals.dict.name);
      forms.validate.code(path.code);
    },
    {
      submission: {
        action: async (field) => {
          try {
            const entity = field().value();
            await this.submit()(fc.mapBtoa(entity));
            await this.message.success(
              generals.success.create(roles.name(entity)),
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
