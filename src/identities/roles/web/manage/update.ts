import { KeyValuePipe } from '@angular/common';
import { Component, effect, inject, input, signal } from '@angular/core';
import { form, FormField, FormRoot } from '@angular/forms/signals';
import { ButtonModule } from 'primeng/button';
import { CheckboxModule } from 'primeng/checkbox';
import { FloatLabelModule } from 'primeng/floatlabel';
import { InputTextModule } from 'primeng/inputtext';
import { LabelModule } from 'primeng/label';

import { ComponentBase, FormsService } from '@/generals/web/components.js';
import { forms } from '@/generals/web/utils.js';
import { generals, roles } from '@/generated/web/i18n.js';
import { RoleUpdateDto } from '@g/dtos.js';
import { RoleProxy } from '@g/web/proxy.js';
import { PermissionGroup } from '@g/web/types.js';

const fc = forms.restrict<RoleUpdateDto>()(['code', 'name'], {
  code: '',
  name: '',
});

function nextGrant(value: boolean | undefined) {
  switch (value) {
    case true:
      return false;
    case false:
      return undefined;
    default:
      return true;
  }
}

@Component({
  imports: [
    KeyValuePipe,
    FormField,
    FormRoot,
    LabelModule,
    FloatLabelModule,
    InputTextModule,
    CheckboxModule,
    ButtonModule,
  ],
  host: {
    class: 'size-full',
  },
  selector: 'role-update',
  templateUrl: `./update.html`,
})
export class RoleUpdateComponent extends ComponentBase {
  readonly forms = inject(FormsService);
  readonly roles = inject(RoleProxy);
  readonly permissions = input.required<Record<string, PermissionGroup>>();
  readonly id = input.required<string>();
  readonly submit =
    input.required<(id: string, dto: RoleUpdateDto) => Promise<void>>();
  readonly grants = signal<Record<string, boolean | undefined>>({});
  readonly entity = signal(fc.default());

  constructor() {
    super();
    effect(async () => {
      const id = this.id();

      try {
        const role = await this.roles.get(id);
        this.grants.set(
          Object.fromEntries(role.grants?.map((u) => [u.code, u.active]) ?? []),
        );
        this.entity.set(fc.mapAtob(role));
      } catch (err) {
        await this.handle(err);
      }
    });
  }

  grant(key: string) {
    this.grants.update((grants) => {
      return {
        ...grants,
        [key]: nextGrant(grants[key]),
      };
    });
  }

  protected readonly form = form(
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
            await this.submit()(this.id(), {
              ...entity,
              grants: Object.entries(this.grants())
                .filter((u) => u[1] !== undefined)
                .map((u) => ({
                  code: u[0],
                  active: u[1],
                })),
            });
            await this.message.success(
              generals.success.update(roles.name(entity)),
            );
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
