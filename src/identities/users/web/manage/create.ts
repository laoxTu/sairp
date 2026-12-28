import { Component, inject, input, signal } from '@angular/core';
import { email, form, FormField, FormRoot } from '@angular/forms/signals';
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
import { forms } from '@/generals/web/utils.js';
import { generals, identities, users } from '@/generated/web/i18n.js';
import { UserCreateDto } from '@g/dtos.js';

const fc = forms.restrict<UserCreateDto>()(
  ['email', 'name', 'password', 'lock', 'verified'],
  {
    verified: false,
    lock: false,
    name: '',
    password: '',
    email: '',
  },
);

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
  protected visible = signal(false);
  hide() {
    return this.visible.set(false);
  }
  show() {
    this.entity.set(fc.default());
    this.form().reset();
    this.visible.set(true);
  }
  mask = true;

  protected readonly entity = signal(fc.default());

  submit = input.required<(dto: UserCreateDto) => Promise<void>>();

  protected readonly form = form(
    this.entity,
    (path) => {
      forms.validate.required(path.email, identities.dict.email);
      forms.validate.required(path.name, generals.dict.name);
      forms.validate.required(path.password, identities.dict.password);
      email(path.email, {
        message: identities.warn.emailInvalid,
      });
    },
    {
      submission: {
        action: async (field) => {
          try {
            const entity = field().value();
            await this.submit()(fc.mapBtoa(entity, ['password']));
            await this.message.success(
              generals.success.create(users.name(entity)),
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
