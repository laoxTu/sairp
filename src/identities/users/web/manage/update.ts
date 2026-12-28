import { Component, inject, input, signal } from '@angular/core';
import { email, form, FormField, FormRoot } from '@angular/forms/signals';
import { ButtonModule } from 'primeng/button';
import { CheckboxModule } from 'primeng/checkbox';
import { DialogModule } from 'primeng/dialog';
import { FloatLabelModule } from 'primeng/floatlabel';
import { IconFieldModule } from 'primeng/iconfield';
import { InputIconModule } from 'primeng/inputicon';
import { InputPasswordModule } from 'primeng/inputpassword';
import { InputTextModule } from 'primeng/inputtext';
import { LabelModule } from 'primeng/label';
import { ProgressBarModule } from 'primeng/progressbar';
import { TabsModule } from 'primeng/tabs';
import { TagModule } from 'primeng/tag';

import { ComponentBase, FormsService } from '@/generals/web/components.js';
import { forms } from '@/generals/web/utils.js';
import { generals, identities, users } from '@/generated/web/i18n.js';
import { RoleListDto, UserDto, UserUpdateDto } from '@g/dtos.js';

const fc = forms.restrict<UserUpdateDto>()(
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
    TabsModule,
    LabelModule,
    FloatLabelModule,
    IconFieldModule,
    InputTextModule,
    InputPasswordModule,
    InputIconModule,
    CheckboxModule,
    TagModule,
    ButtonModule,
    ProgressBarModule,
  ],
  selector: 'user-update',
  templateUrl: `./update.html`,
})
export class UserUpdateComponent extends ComponentBase {
  readonly roles = input.required<RoleListDto[]>();

  protected readonly forms = inject(FormsService);
  protected readonly entity = signal(fc.default());
  protected readonly selectRoles = signal<Set<string>>(new Set());
  protected visible = signal(false);
  protected mask = true;
  protected id = '';

  hide() {
    this.visible.set(false);
  }

  show(id: string, { roles, ...entity }: UserDto) {
    this.id = id;
    this.visible.set(true);
    this.selectRoles.set(new Set(roles?.map((u) => u.name)));
    this.entity.set(fc.mapAtob(entity));
  }

  submit = input.required<(id: string, dto: UserUpdateDto) => Promise<void>>();
  selectRole(role: RoleListDto) {
    this.selectRoles.update((c) => {
      const roles = new Set(c);
      if (roles.has(role.id)) {
        roles.delete(role.id);
      } else {
        roles.add(role.id);
      }
      return {
        ...c,
        roles: [...roles],
      };
    });
  }

  protected readonly form = form(
    this.entity,
    (path) => {
      forms.validate.required(path.email, identities.dict.email);
      forms.validate.required(path.name, generals.dict.name);
      email(path.email, {
        message: identities.warn.emailInvalid,
      });
    },
    {
      submission: {
        action: async (field) => {
          try {
            const entity = field().value();
            await this.submit()(this.id, {
              ...fc.mapBtoa(entity, ['password']),
              roles: [...this.selectRoles()],
            });
            await this.message.success(
              generals.success.update(users.name(entity)),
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
